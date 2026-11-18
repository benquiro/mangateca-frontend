import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import type { PlaceOrderRequest } from '@/shared/api/generated/model'
import { CUSTOMER, problem, renderRoutes, signedIn, visitor } from '@/test/render'
import { server } from '@/test/server'

import { address, cartOf, line, order, ORDER_ID, page } from './test-data'

const cart = cartOf([
  line(),
  line({ productId: 'p-2', title: 'Chainsaw Man, Vol. 15', quantity: 2, subtotal: 17_980 }),
])

function account({
  addresses = [
    address(),
    address({
      id: 'a-2',
      isDefault: false,
      street: 'O’Higgins 456',
      complement: null,
      commune: 'Concepción',
      region: 'BI',
    }),
  ],
  items = cart,
  pending = [] as ReturnType<typeof order>[],
} = {}) {
  signedIn(CUSTOMER)
  server.use(
    http.get('/api/v1/carts/me', () => HttpResponse.json(items)),
    http.get('/api/v1/users/me/addresses', () => HttpResponse.json(page(addresses))),
    http.get('/api/v1/orders', () =>
      HttpResponse.json(page(pending.map((o) => ({ id: o.id, status: o.status })))),
    ),
    http.get('/api/v1/orders/:id', () => HttpResponse.json(pending[0] ?? order())),
    // The payment page that the checkout leads to.
    http.get('/api/v1/genres', () => HttpResponse.json({ content: [] })),
  )
}

const continueButton = () => screen.findByRole('button', { name: 'Continuar al pago' })

describe('checkout · access and steps', () => {
  it('sends a visitor to sign in and brings them back to /checkout', async () => {
    visitor()
    const router = renderRoutes(routes, '/checkout')

    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
    expect(router.state.location.search).toBe('?redirect=%2Fcheckout')
  })

  it('also guards the payment page and returns to it after signing in', async () => {
    visitor()
    const router = renderRoutes(routes, `/checkout/${ORDER_ID}/payment`)

    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
    expect(router.state.location.search).toBe(
      `?redirect=${encodeURIComponent(`/checkout/${ORDER_ID}/payment`)}`,
    )
  })

  it('shows only the logo and the steps, with "Envío" as the current one and the cart as a link back', async () => {
    account()
    renderRoutes(routes, '/checkout')
    await continueButton()

    const header = within(screen.getByRole('banner'))
    expect(header.queryByRole('search')).not.toBeInTheDocument()
    const steps = header.getByRole('list', { name: 'Pasos de la compra' })
    expect(within(steps).getByText('Envío').closest('li')).toHaveAttribute('aria-current', 'step')
    expect(within(steps).getByRole('link', { name: 'Volver al carrito' })).toHaveAttribute(
      'href',
      '/cart',
    )
    expect(within(steps).queryByRole('link', { name: /envío/i })).not.toBeInTheDocument()
    const footer = within(screen.getByRole('contentinfo'))
    expect(footer.getByText('© 2026 Mangateca')).toBeVisible()
    expect(footer.getAllByRole('link').map((link) => link.textContent)).toEqual([
      'Envíos y entregas',
      'Devoluciones',
      'Términos',
      'Contacto',
    ])
  })

  it('goes back to the cart when there is nothing to buy and no pending order', async () => {
    account({ items: cartOf([]) })
    const router = renderRoutes(routes, '/checkout')

    await waitFor(() => expect(router.state.location.pathname).toBe('/cart'))
  })
})

describe('checkout · address', () => {
  it('lists the saved addresses as choices, the default first and checked, and "Agregar una dirección nueva" last', async () => {
    account({
      addresses: [
        address({
          id: 'a-2',
          isDefault: false,
          recipient: 'Pedro Rojas',
          street: 'O’Higgins 456',
          complement: null,
          commune: 'Concepción',
          region: 'BI',
        }),
        address(),
      ],
    })
    renderRoutes(routes, '/checkout')
    await continueButton()

    const radios = screen.getAllByRole('radio')
    expect(radios).toHaveLength(3)
    expect(radios[0]).toBeChecked()
    expect(within(radios[0].closest('label')!).getByText('Predeterminada')).toBeVisible()
    expect(within(radios[0].closest('label')!).getByText('Camila Rojas')).toBeVisible()
    expect(
      within(radios[0].closest('label')!).getByText('Providencia, Metropolitana de Santiago'),
    ).toBeVisible()
    expect(radios[1]).not.toBeChecked()
    expect(within(radios[1].closest('label')!).getByText('Concepción, Biobío')).toBeVisible()
    expect(radios[2].closest('label')).toHaveTextContent('Agregar una dirección nueva')
    expect(screen.queryByLabelText('Destinatario')).not.toBeInTheDocument()
  })

  it('keeps "Editar" out of the radio name and links it to the account addresses', async () => {
    account()
    renderRoutes(routes, '/checkout')
    await continueButton()

    const [first] = screen.getAllByRole('radio')
    expect(first).not.toHaveAccessibleName(/Editar/)
    const edit = screen.getAllByRole('link', { name: 'Editar la dirección de Camila Rojas' })[0]
    expect(edit).toHaveAttribute('href', '/account/addresses')
    expect(first.closest('label')).not.toContainElement(edit)
  })

  it('opens the form on "Agregar una dirección nueva" and moves the focus to "Destinatario"', async () => {
    account()
    renderRoutes(routes, '/checkout')
    await continueButton()

    await userEvent.click(screen.getByRole('radio', { name: 'Agregar una dirección nueva' }))

    expect(await screen.findByLabelText('Destinatario')).toHaveFocus()
    expect(screen.getByLabelText('Comuna')).toBeDisabled()
    await userEvent.selectOptions(screen.getByLabelText('Región'), 'Biobío')
    expect(screen.getByLabelText('Comuna')).toBeEnabled()
    expect(
      within(screen.getByLabelText('Comuna')).getByRole('option', { name: 'Concepción' }),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Guardar en mis direcciones')).toBeChecked()
    expect(screen.getByLabelText('Usar como dirección predeterminada')).not.toBeChecked()
  })

  it('shows the form straight away when there are no saved addresses', async () => {
    account({ addresses: [] })
    renderRoutes(routes, '/checkout')
    await continueButton()

    expect(screen.queryByRole('radio')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Destinatario')).toBeVisible()
    expect(screen.getByText('Para coordinar la entrega.')).toBeVisible()
  })

  it('explains each missing field under it and focuses the first one, without creating the order', async () => {
    account({ addresses: [] })
    let created = false
    server.use(
      http.post('/api/v1/orders', () => {
        created = true
        return HttpResponse.json(order())
      }),
    )
    renderRoutes(routes, '/checkout')

    await userEvent.click(await continueButton())

    expect(await screen.findByText('Ingresa el nombre de quien recibe.')).toBeVisible()
    expect(screen.getByText('Ingresa un teléfono, por ejemplo +56 9 1234 5678.')).toBeVisible()
    expect(screen.getByText('Elige una región.')).toBeVisible()
    expect(screen.getByText('Ingresa la calle y el número.')).toBeVisible()
    expect(screen.getByLabelText('Destinatario')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByLabelText('Destinatario')).toHaveFocus()
    expect(created).toBe(false)
  })
})

describe('checkout · review and summary', () => {
  it('shows how it ships, the lines and the summary with the 30 minute note', async () => {
    account()
    renderRoutes(routes, '/checkout')
    await continueButton()

    expect(screen.getByText('Despacho a todo Chile')).toBeVisible()
    expect(
      screen.getByText(/El número de seguimiento aparecerá en tu pedido cuando lo enviemos/),
    ).toBeVisible()
    const lines = within(screen.getByRole('heading', { name: 'Tu pedido' }).closest('section')!)
    expect(lines.getByText('Frieren, Vol. 11')).toBeVisible()
    expect(lines.getByText('2 unidades')).toBeVisible()
    expect(lines.getByRole('link', { name: 'Editar carrito' })).toHaveAttribute('href', '/cart')
    const summary = within(screen.getByRole('complementary'))
    expect(summary.getByText('$26.970')).toBeVisible()
    expect(summary.getByText('$3.990')).toBeVisible()
    expect(summary.getByText('$30.960')).toBeVisible()
    expect(
      screen.getByText('Guardamos tus productos durante 30 minutos para que completes el pago.'),
    ).toBeVisible()
  })
})

describe('checkout · creating the order', () => {
  it('sends the total the customer saw and the chosen address, then opens the payment', async () => {
    account()
    let body: PlaceOrderRequest | undefined
    let release = () => {}
    const gate = new Promise<void>((resolve) => (release = resolve))
    server.use(
      http.post('/api/v1/orders', async ({ request }) => {
        body = (await request.json()) as PlaceOrderRequest
        await gate
        return HttpResponse.json(order(), { status: 201 })
      }),
    )
    const router = renderRoutes(routes, '/checkout')

    await userEvent.click(await continueButton())

    const busy = await screen.findByRole('button', { name: 'Creando tu pedido…' })
    expect(busy).toBeDisabled()
    release()
    await waitFor(() =>
      expect(router.state.location.pathname).toBe(`/checkout/${ORDER_ID}/payment`),
    )
    expect(body).toEqual({
      expectedTotal: 30_960,
      shippingAddress: {
        recipient: 'Camila Rojas',
        street: 'Av. Providencia 1234',
        additionalInfo: 'Depto. 502',
        commune: 'Providencia',
        region: 'Metropolitana de Santiago',
        phone: '+56 9 8765 4321',
      },
    })
    expect(await screen.findByRole('heading', { name: 'Pago' })).toBeVisible()
  })

  it('saves a new address and orders to it; with "Guardar" off it does not call the addresses API', async () => {
    account({ addresses: [] })
    const saved: unknown[] = []
    const orders: PlaceOrderRequest[] = []
    server.use(
      http.post('/api/v1/users/me/addresses', async ({ request }) => {
        saved.push(await request.json())
        return HttpResponse.json(address(), { status: 201 })
      }),
      http.post('/api/v1/orders', async ({ request }) => {
        orders.push((await request.json()) as PlaceOrderRequest)
        return HttpResponse.json(order(), { status: 201 })
      }),
    )
    const router = renderRoutes(routes, '/checkout')
    await continueButton()

    await userEvent.type(screen.getByLabelText('Destinatario'), 'Camila Rojas')
    await userEvent.type(screen.getByLabelText('Teléfono'), '+56 9 8765 4321')
    await userEvent.selectOptions(screen.getByLabelText('Región'), 'Metropolitana de Santiago')
    await userEvent.selectOptions(screen.getByLabelText('Comuna'), 'Providencia')
    await userEvent.type(screen.getByLabelText('Calle y número'), 'Av. Providencia 1234')
    await userEvent.click(screen.getByLabelText('Usar como dirección predeterminada'))
    await userEvent.click(screen.getByRole('button', { name: 'Continuar al pago' }))

    await waitFor(() =>
      expect(router.state.location.pathname).toBe(`/checkout/${ORDER_ID}/payment`),
    )
    expect(saved).toEqual([
      {
        recipient: 'Camila Rojas',
        phone: '+56 9 8765 4321',
        region: 'RM',
        commune: 'Providencia',
        street: 'Av. Providencia 1234',
        complement: null,
        postalCode: null,
        makeDefault: true,
      },
    ])
    expect(orders[0].shippingAddress).toMatchObject({
      region: 'Metropolitana de Santiago',
      additionalInfo: null,
    })
  })

  it('does not save the address when "Guardar en mis direcciones" is off', async () => {
    account({ addresses: [] })
    let saves = 0
    server.use(
      http.post('/api/v1/users/me/addresses', () => {
        saves += 1
        return HttpResponse.json(address(), { status: 201 })
      }),
      http.post('/api/v1/orders', () => HttpResponse.json(order(), { status: 201 })),
    )
    const router = renderRoutes(routes, '/checkout')
    await continueButton()

    await userEvent.type(screen.getByLabelText('Destinatario'), 'Camila Rojas')
    await userEvent.type(screen.getByLabelText('Teléfono'), '+56987654321')
    await userEvent.selectOptions(screen.getByLabelText('Región'), 'Biobío')
    await userEvent.selectOptions(screen.getByLabelText('Comuna'), 'Concepción')
    await userEvent.type(screen.getByLabelText('Calle y número'), 'O’Higgins 456')
    await userEvent.click(screen.getByLabelText('Guardar en mis direcciones'))
    expect(screen.getByLabelText('Usar como dirección predeterminada')).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: 'Continuar al pago' }))

    await waitFor(() =>
      expect(router.state.location.pathname).toBe(`/checkout/${ORDER_ID}/payment`),
    )
    expect(saves).toBe(0)
  })

  it('on "order-total-changed" stays here with the amber notice, the old price struck through and the new total for the next try', async () => {
    account()
    const changed = cartOf([
      line({ unitPrice: 9990, subtotal: 9990 }),
      line({ productId: 'p-2', title: 'Chainsaw Man, Vol. 15', quantity: 2, subtotal: 17_980 }),
    ])
    const totals: number[] = []
    let respond: 'changed' | 'ok' = 'changed'
    server.use(
      http.post('/api/v1/orders', async ({ request }) => {
        totals.push(((await request.json()) as PlaceOrderRequest).expectedTotal)
        if (respond === 'changed') {
          server.use(http.get('/api/v1/carts/me', () => HttpResponse.json(changed)))
          return problem(409, { type: 'urn:mangateca:problem:order-total-changed' })
        }
        return HttpResponse.json(order(), { status: 201 })
      }),
    )
    const router = renderRoutes(routes, '/checkout')

    await userEvent.click(await continueButton())

    expect(
      await screen.findByText(
        'Algunos precios cambiaron desde que abriste el carrito. Revisa el nuevo total antes de continuar.',
      ),
    ).toBeVisible()
    expect(router.state.location.pathname).toBe('/checkout')
    expect(await screen.findByText('$31.960')).toBeVisible()
    const struck = screen.getByText('Antes', { selector: '.sr-only' }).parentElement!
    expect(struck).toHaveTextContent('$8.990')
    expect(struck).toHaveClass('line-through')

    respond = 'ok'
    await userEvent.click(screen.getByRole('button', { name: 'Continuar al pago' }))
    await waitFor(() =>
      expect(router.state.location.pathname).toBe(`/checkout/${ORDER_ID}/payment`),
    )
    expect(totals).toEqual([30_960, 31_960])
  })

  it('on "cart-not-purchasable" goes back to the cart, where each line shows its state', async () => {
    account()
    server.use(
      http.post('/api/v1/orders', () => {
        server.use(
          http.get('/api/v1/carts/me', () =>
            HttpResponse.json(cartOf([line({ status: 'OUT_OF_STOCK' }), cart.items![1]])),
          ),
          http.get('/api/v1/products/:id/related', () => HttpResponse.json([])),
        )
        return problem(409, {
          type: 'urn:mangateca:problem:cart-not-purchasable',
          lines: [{ productId: 'p-1', status: 'OUT_OF_STOCK' }],
        })
      }),
    )
    const router = renderRoutes(routes, '/checkout')

    await userEvent.click(await continueButton())

    await waitFor(() => expect(router.state.location.pathname).toBe('/cart'))
    expect(
      await screen.findByText('Revisa los productos marcados para poder continuar.'),
    ).toBeVisible()
    expect(
      screen.getByText('Agotado. Quítalo para continuar o pide que te avisemos cuando vuelva.'),
    ).toBeVisible()
  })

  it('on "cart-empty" goes back to the empty cart', async () => {
    account()
    server.use(
      http.post('/api/v1/orders', () => {
        server.use(http.get('/api/v1/carts/me', () => HttpResponse.json(cartOf([]))))
        return problem(409, { type: 'urn:mangateca:problem:cart-empty' })
      }),
    )
    const router = renderRoutes(routes, '/checkout')

    await userEvent.click(await continueButton())

    await waitFor(() => expect(router.state.location.pathname).toBe('/cart'))
  })

  it('shows the generic message in the summary when the API fails, and the button works again', async () => {
    account()
    server.use(http.post('/api/v1/orders', () => problem(500)))
    renderRoutes(routes, '/checkout')

    await userEvent.click(await continueButton())

    expect(await screen.findByRole('alert')).toHaveTextContent(/No se pudo guardar/)
    expect(screen.getByRole('button', { name: 'Continuar al pago' })).toBeEnabled()
  })
})

describe('checkout · back with a pending order', () => {
  it('keeps the order: banner, fixed address and lines, no "Editar carrito" and the way to the payment', async () => {
    account({ items: cartOf([]), pending: [order({}, 27)] })
    renderRoutes(routes, '/checkout')

    expect(await screen.findByText('Tienes un pedido pendiente de pago')).toBeVisible()
    expect(screen.getByText(/Pedido #3B74B152 · quedan/)).toBeVisible()
    expect(screen.getByText(/Tus productos siguen apartados/)).toBeVisible()
    expect(screen.getByText('Es la dirección del pedido #3B74B152.')).toBeVisible()
    expect(screen.getByText('Camila Rojas')).toBeVisible()
    expect(screen.queryByRole('radio')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Destinatario')).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Editar carrito' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Continuar al pago' })).toHaveAttribute(
      'href',
      `/checkout/${ORDER_ID}/payment`,
    )
    expect(
      screen.getByText(
        (_, element) =>
          element?.tagName === 'P' &&
          /^Quedan 2[67]:\d\d para pagar este pedido\.$/.test(element.textContent ?? ''),
      ),
    ).toBeVisible()
  })
})
