import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import type { RouteObject } from 'react-router'

import { RootLayout } from '@/app/RootLayout'
import { routes } from '@/app/routes'
import { StoreLayout } from '@/app/layouts/StoreLayout'
import type { CartItemResponse, CartResponse } from '@/shared/api/generated/model'
import { getGuestCartToken, setGuestCartToken } from '@/shared/api/guest-cart-token'
import { CUSTOMER, problem, renderRoutes, signedIn, visitor } from '@/test/render'
import { server } from '@/test/server'

import { AddToCartButton } from './AddToCartButton'
import { CartPage } from './CartPage'

const TOKEN = 'guest-token-1'
const FROM = 50_000

const line = (overrides: Partial<CartItemResponse> = {}): CartItemResponse => ({
  productId: 'p-1',
  title: 'Frieren, Vol. 11',
  quantity: 1,
  unitPrice: 8990,
  subtotal: 8990,
  status: 'AVAILABLE',
  ...overrides,
})

/** A cart the way the API computes it: only available lines count towards the totals. */
function cartOf(items: CartItemResponse[]): CartResponse {
  const subtotal = items
    .filter((item) => item.status === 'AVAILABLE' || item.status === 'INSUFFICIENT_STOCK')
    .reduce((sum, item) => sum + (item.subtotal ?? 0), 0)
  const shippingCost = subtotal === 0 || subtotal >= FROM ? 0 : 3990
  return {
    items,
    productsSubtotal: subtotal,
    missingForFreeShipping: Math.max(0, FROM - subtotal),
    shippingCost,
    total: subtotal + shippingCost,
    totalQuantity: items.reduce((sum, item) => sum + (item.quantity ?? 0), 0),
  }
}

const storeRoutes: RouteObject[] = [
  {
    Component: RootLayout,
    children: [
      {
        Component: StoreLayout,
        children: [
          { path: '/', element: <AddToCartButton productId="p-1" /> },
          { path: 'cart', Component: CartPage },
        ],
      },
    ],
  },
]

beforeEach(() => {
  localStorage.clear()
  visitor()
  server.use(http.get('/api/v1/genres', () => HttpResponse.json({ content: [] })))
})

/** The visitor has a cart: the credential is stored and the API returns it. */
function visitorWithCart(cart: CartResponse) {
  setGuestCartToken(TOKEN)
  let sentToken: string | null = null
  server.use(
    http.get('/api/v1/guest-carts/current', ({ request }) => {
      sentToken = request.headers.get('Guest-Cart-Token')
      return HttpResponse.json(cart)
    }),
  )
  return { sentToken: () => sentToken }
}

function accountWithCart(cart: CartResponse) {
  signedIn(CUSTOMER)
  server.use(http.get('/api/v1/carts/me', () => HttpResponse.json(cart)))
}

const lineOf = (name: string) => screen.getByRole('heading', { name }).closest('li')!

describe('cart page (T18)', () => {
  it('shows the empty cart to a visitor without a cart, without asking the API', async () => {
    renderRoutes(storeRoutes, '/cart')
    expect(await screen.findByRole('heading', { name: 'Tu carrito está vacío' })).toBeVisible()
    expect(screen.getByText('Toda gran colección empieza con un primer tomo.')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Ver novedades' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Mi lista de deseos' })).toBeVisible()
    expect(screen.queryByText('Resumen')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Carrito' })).toBeVisible()
  })

  it("loads the visitor's cart with its credential and counts the units in the header", async () => {
    const sent = visitorWithCart(cartOf([line({ quantity: 2, subtotal: 17_980 })]))
    renderRoutes(storeRoutes, '/cart')

    expect(await screen.findByRole('heading', { name: 'Frieren, Vol. 11' })).toBeVisible()
    expect(sent.sentToken()).toBe(TOKEN)
    expect(screen.getByText('2 unidades')).toBeVisible()
    expect(await screen.findByRole('link', { name: 'Carrito, 2 unidades' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Frieren, Vol. 11' })).toHaveAttribute(
      'href',
      '/products/p-1',
    )
  })

  it('names the authors and the publisher under each title, whichever of them the API sends', async () => {
    visitorWithCart(
      cartOf([
        line({
          productId: 'p-1',
          title: 'Berserk, Vol. 1',
          authors: [{ id: 'a-1', name: 'Kentaro Miura' }],
          publisher: { id: 'pu-1', name: 'Planeta' },
        }),
        line({ productId: 'p-2', title: 'Sin créditos', authors: [], publisher: null }),
      ]),
    )
    renderRoutes(storeRoutes, '/cart')

    expect(await screen.findByText('Kentaro Miura · Planeta')).toBeVisible()
    expect(lineOf('Sin créditos')).not.toHaveTextContent('·')
  })

  it('drops an expired visitor cart without any notice', async () => {
    setGuestCartToken(TOKEN)
    server.use(http.get('/api/v1/guest-carts/current', () => problem(404)))
    renderRoutes(storeRoutes, '/cart')

    expect(await screen.findByRole('heading', { name: 'Tu carrito está vacío' })).toBeVisible()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(getGuestCartToken()).toBeNull()
  })

  it('shows an error with a retry when the cart cannot be loaded', async () => {
    signedIn(CUSTOMER)
    server.use(http.get('/api/v1/carts/me', () => problem(500)))
    renderRoutes(storeRoutes, '/cart')

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('No pudimos cargar esta página.')

    server.use(http.get('/api/v1/carts/me', () => HttpResponse.json(cartOf([line()]))))
    await userEvent.click(within(alert).getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByRole('heading', { name: 'Frieren, Vol. 11' })).toBeVisible()
  })

  describe('line states', () => {
    const mixed = cartOf([
      line({ productId: 'p-1', title: 'Frieren, Vol. 11' }),
      line({
        productId: 'p-2',
        title: 'Tokyo Ghoul, Vol. 1',
        quantity: 3,
        subtotal: 26_970,
        status: 'INSUFFICIENT_STOCK',
      }),
      line({ productId: 'p-3', title: 'Berserk Maximum, Vol. 6', status: 'OUT_OF_STOCK' }),
      line({ productId: 'p-4', title: 'Watchmen Absolute', status: 'UNAVAILABLE' }),
    ])

    it('explains each state with the texts of the guide and blocks the checkout', async () => {
      accountWithCart(mixed)
      renderRoutes(storeRoutes, '/cart')
      await screen.findByRole('heading', { name: 'Frieren, Vol. 11' })

      expect(lineOf('Frieren, Vol. 11')).not.toHaveTextContent('stock')
      expect(lineOf('Tokyo Ghoul, Vol. 1')).toHaveTextContent(
        'No tenemos stock para esa cantidad. Prueba con menos unidades.',
      )
      expect(lineOf('Berserk Maximum, Vol. 6')).toHaveTextContent(
        'Agotado. Quítalo para continuar o pide que te avisemos cuando vuelva.',
      )
      expect(lineOf('Watchmen Absolute')).toHaveTextContent(
        'Este producto ya no está a la venta. Quítalo para continuar.',
      )

      const checkout = screen.getByRole('button', { name: 'Finalizar compra' })
      expect(checkout).toHaveAttribute('aria-disabled', 'true')
      expect(screen.queryByRole('link', { name: 'Finalizar compra' })).not.toBeInTheDocument()
      expect(checkout).toHaveAccessibleDescription(
        'Revisa los productos marcados para poder continuar.',
      )
    })

    it('offers "Avisarme" only on the sold-out line and the trash can on unavailable ones', async () => {
      accountWithCart(mixed)
      renderRoutes(storeRoutes, '/cart')
      await screen.findByRole('heading', { name: 'Frieren, Vol. 11' })

      expect(
        within(lineOf('Berserk Maximum, Vol. 6')).getByRole('button', { name: /Avisarme/ }),
      ).toBeVisible()
      expect(
        within(lineOf('Watchmen Absolute')).queryByRole('button', { name: /Avisarme/ }),
      ).toBeNull()
      for (const name of ['Berserk Maximum, Vol. 6', 'Watchmen Absolute']) {
        const row = lineOf(name)
        expect(
          within(row).getByRole('button', { name: `Quitar ${name} del carrito` }),
        ).toBeVisible()
        expect(within(row).queryByRole('button', { name: 'Añadir una unidad' })).toBeNull()
      }
      // A withdrawn product shows no price.
      expect(lineOf('Watchmen Absolute')).not.toHaveTextContent('$')
    })

    it('sends a visitor who asks to be notified to sign in and back to the cart', async () => {
      setGuestCartToken(TOKEN)
      server.use(http.get('/api/v1/guest-carts/current', () => HttpResponse.json(mixed)))
      const router = renderRoutes(storeRoutes, '/cart')
      await screen.findByRole('heading', { name: 'Frieren, Vol. 11' })

      await userEvent.click(screen.getByRole('button', { name: /Avisarme/ }))
      await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
      expect(router.state.location.search).toBe('?redirect=%2Fcart')
    })

    it('puts a signed-in customer on the wishlist and confirms it', async () => {
      accountWithCart(mixed)
      let saved: string | undefined
      server.use(
        http.put('/api/v1/users/me/wishlist-items/:productId', ({ params }) => {
          saved = String(params.productId)
          return new HttpResponse(null, { status: 204 })
        }),
      )
      renderRoutes(storeRoutes, '/cart')
      await screen.findByRole('heading', { name: 'Frieren, Vol. 11' })

      await userEvent.click(screen.getByRole('button', { name: /Avisarme/ }))
      expect(await screen.findByRole('button', { name: 'Te avisaremos' })).toHaveAttribute(
        'aria-disabled',
        'true',
      )
      expect(saved).toBe('p-3')
    })
  })

  describe('quantities and removal', () => {
    it('changes the quantity of a line and shows the new totals', async () => {
      accountWithCart(cartOf([line()]))
      let body: unknown
      server.use(
        http.put('/api/v1/carts/me/items/:productId', async ({ request }) => {
          body = await request.json()
          return HttpResponse.json(cartOf([line({ quantity: 2, subtotal: 17_980 })]))
        }),
      )
      renderRoutes(storeRoutes, '/cart')
      await screen.findByRole('heading', { name: 'Frieren, Vol. 11' })

      await userEvent.click(screen.getByRole('button', { name: 'Añadir una unidad' }))
      expect(await screen.findByText('$17.980', { selector: 'p' })).toBeVisible()
      expect(body).toEqual({ quantity: 2 })
    })

    it('stops at 10 units: `+` is disabled and sends nothing', async () => {
      accountWithCart(cartOf([line({ quantity: 10, subtotal: 89_900 })]))
      renderRoutes(storeRoutes, '/cart')
      await screen.findByRole('heading', { name: 'Frieren, Vol. 11' })

      const plus = screen.getByRole('button', { name: 'Añadir una unidad' })
      expect(plus).toHaveAttribute('aria-disabled', 'true')
      await userEvent.click(plus) // an unmocked request would fail the test
    })

    it('shows the stock refusal under the line', async () => {
      accountWithCart(cartOf([line()]))
      server.use(
        http.put('/api/v1/carts/me/items/:productId', () =>
          problem(409, { type: 'urn:mangateca:problem:cart-insufficient-stock' }),
        ),
      )
      renderRoutes(storeRoutes, '/cart')
      await screen.findByRole('heading', { name: 'Frieren, Vol. 11' })

      await userEvent.click(screen.getByRole('button', { name: 'Añadir una unidad' }))
      expect(await screen.findByText(/No tenemos stock para esa cantidad/)).toBeVisible()
    })

    it('removes a line and lets the customer undo it, with the focus on "Deshacer"', async () => {
      const frieren = line({ quantity: 2, subtotal: 17_980 })
      const saga = line({ productId: 'p-2', title: 'Saga, Vol. 11', subtotal: 17_990 })
      accountWithCart(cartOf([frieren, saga]))
      let added: unknown
      server.use(
        http.delete('/api/v1/carts/me/items/:productId', () =>
          HttpResponse.json(cartOf([frieren])),
        ),
        http.post('/api/v1/carts/me/items', async ({ request }) => {
          added = await request.json()
          return HttpResponse.json(cartOf([frieren, saga]))
        }),
      )
      renderRoutes(storeRoutes, '/cart')
      await screen.findByRole('heading', { name: 'Frieren, Vol. 11' })

      // With two units `−` takes one away; at one unit it becomes the trash can.
      expect(
        within(lineOf('Frieren, Vol. 11')).getByRole('button', { name: 'Quitar una unidad' }),
      ).toBeVisible()
      await userEvent.click(
        within(lineOf('Saga, Vol. 11')).getByRole('button', {
          name: 'Quitar Saga, Vol. 11 del carrito',
        }),
      )
      const undo = await screen.findByRole('button', { name: 'Deshacer' })
      expect(screen.getByText(/Quitaste/)).toHaveTextContent('Quitaste Saga, Vol. 11 del carrito.')
      expect(undo).toHaveFocus()
      expect(screen.queryByRole('heading', { name: 'Saga, Vol. 11' })).not.toBeInTheDocument()

      await userEvent.click(undo)
      expect(await screen.findByRole('heading', { name: 'Saga, Vol. 11' })).toBeVisible()
      expect(added).toEqual({ productId: 'p-2', quantity: 1 })
      // An undone removal does not announce "Añadido al carrito".
      expect(screen.queryByText('Añadido al carrito')).not.toBeInTheDocument()
    })

    it('goes straight to the empty cart, with no undo, when the last product is removed', async () => {
      accountWithCart(cartOf([line()]))
      server.use(
        http.delete('/api/v1/carts/me/items/:productId', () => HttpResponse.json(cartOf([]))),
      )
      renderRoutes(storeRoutes, '/cart')
      await screen.findByRole('heading', { name: 'Frieren, Vol. 11' })

      await userEvent.click(
        screen.getByRole('button', { name: 'Quitar Frieren, Vol. 11 del carrito' }),
      )
      expect(await screen.findByRole('heading', { name: 'Tu carrito está vacío' })).toBeVisible()
      expect(screen.queryByRole('button', { name: 'Deshacer' })).not.toBeInTheDocument()
      expect(screen.getByRole('link', { name: 'Ver novedades' })).toHaveFocus()
    })

    it("edits a visitor's cart with its credential", async () => {
      visitorWithCart(cartOf([line()]))
      let token: string | null = null
      server.use(
        http.put('/api/v1/guest-carts/current/items/:productId', ({ request }) => {
          token = request.headers.get('Guest-Cart-Token')
          return HttpResponse.json(cartOf([line({ quantity: 2, subtotal: 17_980 })]))
        }),
      )
      renderRoutes(storeRoutes, '/cart')
      await screen.findByRole('heading', { name: 'Frieren, Vol. 11' })

      await userEvent.click(screen.getByRole('button', { name: 'Añadir una unidad' }))
      await screen.findByText('$17.980', { selector: 'p' })
      expect(token).toBe(TOKEN)
    })
  })

  describe('summary', () => {
    it('shows the missing amount for free shipping and the flat rate', async () => {
      accountWithCart(cartOf([line()]))
      renderRoutes(storeRoutes, '/cart')
      await screen.findByRole('heading', { name: 'Frieren, Vol. 11' })

      expect(screen.getByText(/Te faltan/)).toHaveTextContent(
        'Te faltan $41.010 para el envío gratis.',
      )
      const bar = screen.getByRole('progressbar', { name: 'Progreso hacia el envío gratis' })
      expect(bar).toHaveAttribute('aria-valuenow', '8990')
      expect(bar).toHaveAttribute('aria-valuemax', '50000')
      const summary = screen.getByRole('complementary', { name: 'Resumen' })
      expect(within(summary).getByText('Envío').nextSibling).toHaveTextContent('$3.990')
      expect(within(summary).getByText('Total').nextSibling).toHaveTextContent('$12.980')
    })

    it('shows free shipping once the threshold is reached', async () => {
      accountWithCart(cartOf([line({ quantity: 6, subtotal: 53_940 })]))
      renderRoutes(storeRoutes, '/cart')
      await screen.findByRole('heading', { name: 'Frieren, Vol. 11' })

      expect(screen.getByText('Tu pedido tiene envío gratis')).toBeVisible()
      const summary = screen.getByRole('complementary', { name: 'Resumen' })
      expect(within(summary).getByText('Envío').nextSibling).toHaveTextContent('Gratis')
    })

    it('hides the free shipping card when no product is available', async () => {
      accountWithCart(cartOf([line({ status: 'OUT_OF_STOCK' })]))
      renderRoutes(storeRoutes, '/cart')
      await screen.findByRole('heading', { name: 'Frieren, Vol. 11' })

      expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Finalizar compra' })).toHaveAttribute(
        'aria-disabled',
        'true',
      )
    })

    it('sends a signed-in customer to the checkout and a visitor to sign in first', async () => {
      accountWithCart(cartOf([line()]))
      renderRoutes(storeRoutes, '/cart')
      expect(await screen.findByRole('link', { name: 'Finalizar compra' })).toHaveAttribute(
        'href',
        '/checkout',
      )
    })

    it('asks a visitor to sign in before the checkout', async () => {
      visitorWithCart(cartOf([line()]))
      renderRoutes(storeRoutes, '/cart')
      expect(await screen.findByRole('link', { name: 'Finalizar compra' })).toHaveAttribute(
        'href',
        '/login?redirect=%2Fcheckout',
      )
    })
  })
})

describe('add to cart', () => {
  const addButton = () => screen.findByRole('button', { name: 'Añadir al carrito' })

  it("creates the visitor's cart, keeps the credential and shows the card and the counter", async () => {
    let body: unknown
    server.use(
      http.post('/api/v1/guest-carts', async ({ request }) => {
        body = await request.json()
        return HttpResponse.json({ guestCartToken: TOKEN, cart: cartOf([line()]) }, { status: 201 })
      }),
    )
    renderRoutes(storeRoutes, '/')

    await userEvent.click(await addButton())

    expect(await screen.findByText('Añadido al carrito')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Ver carrito' })).toHaveAttribute('href', '/cart')
    expect(await screen.findByRole('link', { name: 'Carrito, 1 unidad' })).toBeVisible()
    expect(body).toEqual({ productId: 'p-1', quantity: 1 })
    expect(getGuestCartToken()).toBe(TOKEN)
    expect(await screen.findByRole('button', { name: 'Añadir al carrito' })).toBeVisible()
  })

  it('adds to the existing visitor cart with its credential', async () => {
    setGuestCartToken(TOKEN)
    let token: string | null = null
    server.use(
      http.get('/api/v1/guest-carts/current', () => HttpResponse.json(cartOf([]))),
      http.post('/api/v1/guest-carts/current/items', ({ request }) => {
        token = request.headers.get('Guest-Cart-Token')
        return HttpResponse.json(cartOf([line()]))
      }),
    )
    renderRoutes(storeRoutes, '/')

    await userEvent.click(await addButton())
    await screen.findByText('Añadido al carrito')
    expect(token).toBe(TOKEN)
  })

  it('starts a new visitor cart when the stored one expired', async () => {
    setGuestCartToken('expired')
    server.use(
      http.get('/api/v1/guest-carts/current', () => problem(404)),
      http.post('/api/v1/guest-carts/current/items', () => problem(404)),
      http.post('/api/v1/guest-carts', () =>
        HttpResponse.json({ guestCartToken: 'fresh', cart: cartOf([line()]) }, { status: 201 }),
      ),
    )
    renderRoutes(storeRoutes, '/')

    await userEvent.click(await addButton())
    await screen.findByText('Añadido al carrito')
    expect(getGuestCartToken()).toBe('fresh')
  })

  it('adds to the account cart when signed in', async () => {
    signedIn(CUSTOMER)
    let body: unknown
    server.use(
      http.post('/api/v1/carts/me/items', async ({ request }) => {
        body = await request.json()
        return HttpResponse.json(cartOf([line()]))
      }),
    )
    renderRoutes(storeRoutes, '/')

    await userEvent.click(await addButton())
    await screen.findByText('Añadido al carrito')
    expect(body).toEqual({ productId: 'p-1', quantity: 1 })
    expect(getGuestCartToken()).toBeNull()
  })

  it('tells the customer when the cart is full', async () => {
    signedIn(CUSTOMER)
    server.use(
      http.post('/api/v1/carts/me/items', () =>
        problem(409, { type: 'urn:mangateca:problem:cart-full' }),
      ),
    )
    renderRoutes(storeRoutes, '/')

    await userEvent.click(await addButton())
    expect(
      await screen.findByText(
        'Tu carrito ya tiene 50 productos distintos, el máximo. Quita alguno para añadir otro.',
      ),
    ).toBeVisible()
    expect(screen.queryByText('Añadido al carrito')).not.toBeInTheDocument()
  })
})

describe('merging the visitor cart on sign-in', () => {
  const TOKEN_RESPONSE = { access_token: 'token', token_type: 'Bearer', expires_in: 900 }

  /** Visitor until the login succeeds; afterwards the account answers. */
  function serverSignsIn() {
    let signedInNow = false
    server.use(
      http.post('/api/v1/auth/login', () => {
        signedInNow = true
        return HttpResponse.json(TOKEN_RESPONSE)
      }),
      http.get('/api/v1/auth/me', () =>
        signedInNow ? HttpResponse.json(CUSTOMER) : problem(401, { type: 'about:blank' }),
      ),
    )
  }

  async function signInThroughTheForm() {
    await screen.findByRole('heading', { level: 1, name: 'Iniciar sesión' })
    await userEvent.type(screen.getByLabelText('Correo'), 'camila@ejemplo.cl')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'Mangateca2026!')
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))
  }

  it('merges, spends the credential and warns about the adjusted lines', async () => {
    setGuestCartToken(TOKEN)
    serverSignsIn()
    let body: unknown
    const merged = cartOf([
      line({ productId: 'p-9', title: 'Tokyo Ghoul, Vol. 1', quantity: 10, subtotal: 89_900 }),
    ])
    server.use(
      http.post('/api/v1/carts/me/merges', async ({ request }) => {
        body = await request.json()
        return HttpResponse.json({
          cart: merged,
          adjustedLines: [
            {
              productId: 'p-9',
              reason: 'LINE_MAXIMUM',
              requestedQuantity: 12,
              resultingQuantity: 10,
            },
            { productId: 'p-8', reason: 'UNAVAILABLE', requestedQuantity: 1, resultingQuantity: 0 },
          ],
        })
      }),
      http.get('/api/v1/carts/me', () => HttpResponse.json(merged)),
    )
    renderRoutes(routes, '/login')

    await signInThroughTheForm()

    expect(
      await screen.findByText(
        'Ajustamos la cantidad de Tokyo Ghoul, Vol. 1. 1 producto de tu carrito anterior no se pudo sumar',
      ),
    ).toBeVisible()
    expect(body).toEqual({ guestCartToken: TOKEN })
    expect(getGuestCartToken()).toBeNull()
    expect(await screen.findByRole('link', { name: 'Carrito, 10 unidades' })).toBeVisible()
  })

  it('merges silently when nothing was adjusted', async () => {
    setGuestCartToken(TOKEN)
    serverSignsIn()
    const merged = cartOf([line()])
    server.use(
      http.post('/api/v1/carts/me/merges', () =>
        HttpResponse.json({ cart: merged, adjustedLines: [] }),
      ),
      http.get('/api/v1/carts/me', () => HttpResponse.json(merged)),
    )
    renderRoutes(routes, '/login')

    await signInThroughTheForm()

    expect(await screen.findByRole('link', { name: 'Carrito, 1 unidad' })).toBeVisible()
    expect(screen.queryByText(/Ajustamos/)).not.toBeInTheDocument()
    expect(getGuestCartToken()).toBeNull()
  })

  it('forgets a credential that already expired and signs in anyway', async () => {
    setGuestCartToken(TOKEN)
    serverSignsIn()
    server.use(
      http.post('/api/v1/carts/me/merges', () => problem(404)),
      http.get('/api/v1/carts/me', () => HttpResponse.json(cartOf([]))),
    )
    const router = renderRoutes(routes, '/login')

    await signInThroughTheForm()

    await waitFor(() => expect(router.state.location.pathname).toBe('/'))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(getGuestCartToken()).toBeNull()
  })

  it('keeps the credential when the merge cannot reach the server, and still signs in', async () => {
    setGuestCartToken(TOKEN)
    serverSignsIn()
    server.use(
      http.post('/api/v1/carts/me/merges', () => HttpResponse.error()),
      http.get('/api/v1/carts/me', () => HttpResponse.json(cartOf([]))),
    )
    const router = renderRoutes(routes, '/login')

    await signInThroughTheForm()

    await waitFor(() => expect(router.state.location.pathname).toBe('/'))
    expect(getGuestCartToken()).toBe(TOKEN)
  })

  it('does not call the API when there is no visitor cart', async () => {
    serverSignsIn()
    server.use(http.get('/api/v1/carts/me', () => HttpResponse.json(cartOf([]))))
    const router = renderRoutes(routes, '/login')

    await signInThroughTheForm()

    await waitFor(() => expect(router.state.location.pathname).toBe('/'))
  })
})
