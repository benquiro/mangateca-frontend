import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import type {
  PageResponseProductSummaryResponse,
  ProductSummaryResponse,
} from '@/shared/api/generated/model'
import { CUSTOMER, problem, renderRoutes, signedIn, visitor } from '@/test/render'
import { server } from '@/test/server'

const product = (overrides: Partial<ProductSummaryResponse> = {}): ProductSummaryResponse => ({
  id: 'p-1',
  title: 'Frieren, Vol. 11',
  type: 'MANGA',
  price: 8990,
  available: true,
  coverUrl: 'https://img.example/p-1.jpg',
  authors: [{ id: 'a-1', name: 'Kanehito Yamada' }],
  offer: null,
  rating: { average: 4.8, count: 40 },
  ...overrides,
})

const page = (
  content: ProductSummaryResponse[],
  totalPages = 1,
  number = 0,
): PageResponseProductSummaryResponse => ({
  content,
  page: { number, size: 24, totalElements: content.length * totalPages, totalPages },
})

const named = (...names: string[]) => ({
  content: names.map((name, index) => ({ id: `${name.toLowerCase().slice(0, 2)}-${index}`, name })),
  page: { number: 0, size: 100, totalElements: names.length, totalPages: 1 },
})

/** The query of every `GET /products` the screen made, newest last. */
let requests: URLSearchParams[]
let wishlistRequests: URLSearchParams[]

function mockProducts(response: () => PageResponseProductSummaryResponse | Response) {
  server.use(
    http.get('/api/v1/products', ({ request }) => {
      requests.push(new URL(request.url).searchParams)
      const body = response()
      return body instanceof Response ? body : HttpResponse.json(body)
    }),
  )
}
const lastRequest = () => requests[requests.length - 1]

beforeEach(() => {
  requests = []
  wishlistRequests = []
  localStorage.clear()
  visitor()
  server.use(
    http.get('/api/v1/genres', () => HttpResponse.json(named('Shonen', 'Fantasía'))),
    http.get('/api/v1/authors', () => HttpResponse.json(named('Eiichiro Oda', 'Alan Moore'))),
    http.get('/api/v1/publishers', () => HttpResponse.json(named('Planeta', 'Norma'))),
    http.get('/api/v1/series', () => HttpResponse.json(named('One Piece', 'Frieren'))),
  )
  mockProducts(() => page([product()]))
})

function wishlisted(ids: string[]) {
  signedIn(CUSTOMER)
  server.use(
    http.get('/api/v1/users/me/wishlist-product-ids', ({ request }) => {
      wishlistRequests.push(new URL(request.url).searchParams)
      return HttpResponse.json({ productIds: ids })
    }),
  )
}

const open = (url: string) => renderRoutes(routes, url)
const search = (router: ReturnType<typeof open>) =>
  new URLSearchParams(router.state.location.search)

describe('listing template', () => {
  it('asks for what the URL says and shows it in the controls', async () => {
    mockProducts(() => page([product()], 5, 1))
    open('/catalog?genreId=fa-1&sort=price,asc&page=2&available=true&minPrice=5000')

    expect(await screen.findByRole('heading', { level: 1, name: 'Catálogo' })).toBeVisible()
    expect(await screen.findByRole('heading', { name: 'Frieren, Vol. 11' })).toBeVisible()
    expect(Object.fromEntries(lastRequest())).toMatchObject({
      genreId: 'fa-1',
      sort: 'price,asc',
      page: '1',
      size: '24',
      available: 'true',
      minPrice: '5000',
    })
    expect(screen.getByRole('combobox', { name: 'Ordenar por' })).toHaveValue('price,asc')
    expect(screen.getByRole('switch', { name: 'Solo disponibles' })).toBeChecked()
    expect(await screen.findByRole('checkbox', { name: 'Fantasía' })).toBeChecked()
    expect(screen.getByRole('textbox', { name: 'Precio mínimo' })).toHaveValue('5.000')
    expect(screen.getByRole('button', { name: 'Página 2' })).toHaveAttribute('aria-current', 'page')
  })

  it('a filter goes into the URL, restarts the page and asks again', async () => {
    mockProducts(() => page([product()], 5, 2))
    const router = open('/catalog?page=3')
    await screen.findByRole('heading', { name: 'Frieren, Vol. 11' })

    await userEvent.click(screen.getByRole('checkbox', { name: 'Manga' }))

    await waitFor(() => expect(search(router).get('type')).toBe('MANGA'))
    expect(search(router).has('page')).toBe(false)
    await waitFor(() => expect(lastRequest().get('type')).toBe('MANGA'))
    expect(lastRequest().get('page')).toBe('0')
  })

  it('several values per group: ticking another adds it, unticking removes only that one', async () => {
    const router = open('/catalog?genreId=fa-1')
    await userEvent.click(await screen.findByRole('checkbox', { name: 'Shonen' }))

    await waitFor(() => expect(search(router).getAll('genreId')).toEqual(['fa-1', 'sh-0']))
    expect(screen.getByRole('checkbox', { name: 'Fantasía' })).toBeChecked()
    // The generated client sends a list as one comma separated value, which the API accepts.
    expect(requests.at(-1)?.get('genreId')).toBe('fa-1,sh-0')

    await userEvent.click(screen.getByRole('checkbox', { name: 'Fantasía' }))
    await waitFor(() => expect(search(router).getAll('genreId')).toEqual(['sh-0']))
  })

  it('each chosen value is its own tag and removing one keeps the rest', async () => {
    const router = open('/catalog?genreId=fa-1&genreId=sh-0')
    const tags = await screen.findByRole('list', { name: 'Filtros aplicados' })

    await userEvent.click(await within(tags).findByRole('button', { name: /Fantasía/ }))

    await waitFor(() => expect(search(router).getAll('genreId')).toEqual(['sh-0']))
  })

  it('the order and the page are kept in the URL too', async () => {
    mockProducts(() => page([product()], 5))
    const router = open('/catalog')
    await screen.findByRole('heading', { name: 'Frieren, Vol. 11' })

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Ordenar por' }), 'rating')
    await waitFor(() => expect(search(router).get('sort')).toBe('rating'))

    await userEvent.click(screen.getByRole('button', { name: 'Página 2' }))
    await waitFor(() => expect(search(router).get('page')).toBe('2'))
    expect(document.getElementById('main')).toHaveFocus()
    expect(search(router).get('sort')).toBe('rating')
  })

  it('the price waits for typing to pause and is written with thousands dots', async () => {
    const router = open('/catalog')
    await screen.findByRole('heading', { name: 'Frieren, Vol. 11' })

    await userEvent.type(screen.getByRole('textbox', { name: 'Precio mínimo' }), '20000')
    expect(screen.getByRole('textbox', { name: 'Precio mínimo' })).toHaveValue('20.000')
    expect(search(router).has('minPrice')).toBe(false)

    await waitFor(() => expect(search(router).get('minPrice')).toBe('20000'), { timeout: 2000 })
    await waitFor(() => expect(lastRequest().get('minPrice')).toBe('20000'))
  })

  it('a price shortcut sets the range and pressing it again removes it', async () => {
    const router = open('/catalog')
    await screen.findByRole('heading', { name: 'Frieren, Vol. 11' })

    const shortcut = screen.getByRole('button', { name: '$10.000 – $20.000' })
    await userEvent.click(shortcut)
    await waitFor(() => expect(search(router).get('minPrice')).toBe('10000'))
    expect(search(router).get('maxPrice')).toBe('20000')
    expect(shortcut).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('textbox', { name: 'Precio máximo' })).toHaveValue('20.000')

    await userEvent.click(shortcut)
    await waitFor(() => expect(search(router).has('minPrice')).toBe(false))
    expect(screen.getByRole('textbox', { name: 'Precio mínimo' })).toHaveValue('')
  })

  it('"Fecha de publicación" turns into publishedFrom', async () => {
    open('/catalog')
    await screen.findByRole('heading', { name: 'Frieren, Vol. 11' })

    await userEvent.click(screen.getByRole('radio', { name: 'Este año' }))
    await waitFor(() =>
      expect(lastRequest().get('publishedFrom')).toBe(`${new Date().getFullYear()}-01-01`),
    )
  })

  it('applied tags and "Quitar filtros" undo filters and keep the order', async () => {
    const router = open('/catalog?genreId=fa-1&available=true&sort=title')
    const tags = await screen.findByRole('list', { name: 'Filtros aplicados' })
    expect(
      await within(tags).findByRole('button', { name: 'Quitar filtro Fantasía' }),
    ).toBeVisible()

    await userEvent.click(within(tags).getByRole('button', { name: 'Quitar filtro Fantasía' }))
    await waitFor(() => expect(search(router).has('genreId')).toBe(false))
    expect(search(router).get('available')).toBe('true')

    await userEvent.click(screen.getByRole('button', { name: 'Quitar filtros' }))
    await waitFor(() => expect(search(router).has('available')).toBe(false))
    expect(search(router).get('sort')).toBe('title')
    expect(screen.queryByRole('list', { name: 'Filtros aplicados' })).not.toBeInTheDocument()
  })

  it('long lists show 6 options and "Ver N más"', async () => {
    const many = Array.from({ length: 9 }, (_, index) => `Género ${index + 1}`)
    server.use(http.get('/api/v1/genres', () => HttpResponse.json(named(...many))))
    open('/catalog')
    const group = (await screen.findByRole('group', { name: 'Género' })) as HTMLElement
    await within(group).findByRole('checkbox', { name: 'Género 1' })

    expect(within(group).getAllByRole('checkbox')).toHaveLength(6)
    await userEvent.click(within(group).getByRole('button', { name: 'Ver 3 más' }))
    expect(within(group).getAllByRole('checkbox')).toHaveLength(9)
    expect(within(group).getByRole('button', { name: 'Ver menos' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
  })

  it('the author box asks the API with the text typed and lists what it answers', async () => {
    const asked: (string | null)[] = []
    server.use(
      http.get('/api/v1/authors', ({ request }) => {
        const q = new URL(request.url).searchParams.get('q')
        asked.push(q)
        return HttpResponse.json(q ? named('Eiichiro Oda') : named('Eiichiro Oda', 'Alan Moore'))
      }),
    )
    open('/catalog')
    const group = (await screen.findByRole('group', { name: 'Autor' })) as HTMLElement
    await within(group).findByRole('checkbox', { name: 'Alan Moore' })

    await userEvent.type(within(group).getByRole('searchbox', { name: 'Buscar autor' }), 'oda')

    await waitFor(() => expect(asked).toContain('oda'))
    await waitFor(() => expect(within(group).getAllByRole('checkbox')).toHaveLength(1))
    expect(within(group).getByRole('checkbox', { name: 'Eiichiro Oda' })).toBeInTheDocument()
  })

  it('announces the number of results to screen readers only', async () => {
    mockProducts(() => page([product(), product({ id: 'p-2', title: 'Dandadan, Vol. 9' })]))
    open('/catalog')
    const count = await screen.findByText('2 títulos')
    expect(count).toHaveAttribute('aria-live', 'polite')
    expect(count).toHaveClass('sr-only')
  })

  it('fades the old results while the new ones arrive', async () => {
    open('/catalog')
    await screen.findByRole('heading', { name: 'Frieren, Vol. 11' })
    let release = () => {}
    const held = new Promise<void>((resolve) => (release = resolve))
    server.use(
      http.get('/api/v1/products', async () => {
        await held
        return HttpResponse.json(page([product({ id: 'p-9', title: 'Otro' })]))
      }),
    )

    await userEvent.click(screen.getByRole('switch', { name: 'Solo disponibles' }))
    // The whole results block fades, not only the list (prototype `.results.loading`).
    const grid = screen.getByRole('heading', { name: 'Frieren, Vol. 11' }).closest('ul')!
    const block = grid.parentElement!
    await waitFor(() => expect(block).toHaveClass('opacity-40'))
    expect(block).toHaveAttribute('aria-busy', 'true')

    release()
    expect(await screen.findByRole('heading', { name: 'Otro' })).toBeVisible()
  })
})

describe('states', () => {
  it('shows placeholders while the first results load', async () => {
    let release = () => {}
    const held = new Promise<void>((resolve) => (release = resolve))
    server.use(
      http.get('/api/v1/products', async () => {
        await held
        return HttpResponse.json(page([product()]))
      }),
    )
    open('/catalog')
    expect(await screen.findByRole('list', { name: 'Cargando resultados' })).toHaveAttribute(
      'aria-busy',
      'true',
    )
    release()
    expect(await screen.findByRole('heading', { name: 'Frieren, Vol. 11' })).toBeVisible()
  })

  it('without results: the empty state with "Quitar filtros"', async () => {
    mockProducts(() => page([], 0))
    const router = open('/catalog?available=true')
    expect(
      await screen.findByRole('heading', { name: 'No hay títulos con estos filtros' }),
    ).toBeVisible()

    const empty = screen.getByRole('heading', {
      name: 'No hay títulos con estos filtros',
    }).parentElement!
    await userEvent.click(within(empty).getByRole('button', { name: 'Quitar filtros' }))
    await waitFor(() => expect(search(router).has('available')).toBe(false))
  })

  it('a search without results names the search text', async () => {
    mockProducts(() => page([], 0))
    open('/search?q=zzzz')
    expect(
      await screen.findByRole('heading', { name: 'No hay resultados para “zzzz”' }),
    ).toBeVisible()
  })

  it('shows the API message with a retry when the results cannot load', async () => {
    mockProducts(() => problem(500))
    open('/catalog')
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('No pudimos cargar esta página.')

    mockProducts(() => page([product()]))
    await userEvent.click(within(alert).getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByRole('heading', { name: 'Frieren, Vol. 11' })).toBeVisible()
  })

  it('a page past the end offers the first one', async () => {
    mockProducts(() => page([], 2, 8))
    const router = open('/catalog?page=9')
    await userEvent.click(await screen.findByRole('button', { name: 'Ir a la primera página' }))
    await waitFor(() => expect(search(router).has('page')).toBe(false))
  })
})

describe('presets', () => {
  it.each([
    ['/manga', 'Manga', { type: 'MANGA' }],
    ['/comics', 'Cómics', { type: 'COMIC' }],
    ['/books', 'Libros', { type: 'LIBRO' }],
    ['/deals', 'Ofertas', { onSale: 'true' }],
    ['/best-sellers', 'Más vendidos', { sort: 'bestSelling' }],
    ['/search?q=one+piece', 'Resultados para “one piece”', { q: 'one piece', sort: 'relevance' }],
  ])('%s sends its own parameters', async (url, title, expected) => {
    open(url)
    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeVisible()
    await waitFor(() => expect(requests.length).toBeGreaterThan(0))
    expect(Object.fromEntries(lastRequest())).toMatchObject(expected)
  })

  it('a type page does not offer the type filter and cannot be overridden', async () => {
    open('/manga?type=LIBRO')
    await screen.findByRole('heading', { name: 'Frieren, Vol. 11' })
    expect(screen.queryByRole('checkbox', { name: 'Libros' })).not.toBeInTheDocument()
    expect(lastRequest().get('type')).toBe('MANGA')
  })

  it('deals does not offer the offer switch', async () => {
    open('/deals')
    await screen.findByRole('heading', { name: 'Frieren, Vol. 11' })
    expect(screen.queryByRole('switch', { name: 'En oferta' })).not.toBeInTheDocument()
    expect(screen.getByRole('switch', { name: 'Solo disponibles' })).toBeVisible()
  })

  it('best sellers can still be reordered', async () => {
    const router = open('/best-sellers')
    const select = await screen.findByRole('combobox', { name: 'Ordenar por' })
    expect(select).toHaveValue('bestSelling')

    await userEvent.selectOptions(select, 'relevance')
    await waitFor(() => expect(search(router).get('sort')).toBe('relevance'))
  })

  it('upcoming: from today, soonest first, "Avisarme" instead of the cart', async () => {
    open('/upcoming')
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Próximos lanzamientos' }),
    ).toBeVisible()
    await screen.findByRole('heading', { name: 'Frieren, Vol. 11' })

    const today = new Date()
    const pad = (n: number) => String(n).padStart(2, '0')
    expect(lastRequest().get('publishedFrom')).toBe(
      `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`,
    )
    expect(lastRequest().get('sort')).toBe('publicationDate,asc')
    expect(
      screen.getByRole('button', {
        name: 'Avisarme cuando Frieren, Vol. 11 vuelva a estar disponible',
      }),
    ).toBeVisible()
    expect(screen.queryByRole('button', { name: /Añadir al carrito/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('radio', { name: 'Este año' })).not.toBeInTheDocument()
  })

  it('a search without text is the catalog', async () => {
    const router = open('/search')
    await waitFor(() => expect(router.state.location.pathname).toBe('/catalog'))
  })
})

describe('product card', () => {
  it('shows cover, title, author, price and one action', async () => {
    open('/catalog')
    const title = await screen.findByRole('heading', { name: 'Frieren, Vol. 11' })
    const card = title.closest('article')!
    expect(within(card).getByRole('link', { name: 'Frieren, Vol. 11' })).toHaveAttribute(
      'href',
      '/products/p-1',
    )
    expect(within(card).getByText('Kanehito Yamada')).toBeVisible()
    expect(within(card).getByText('$8.990')).toBeVisible()
    expect(
      within(card).getByRole('button', { name: 'Añadir al carrito Frieren, Vol. 11' }),
    ).toBeVisible()
    // The rating is not shown on cards, only on the product page.
    expect(within(card).queryByRole('img')).not.toBeInTheDocument()
    expect(within(card).queryByText(/4,8|estrellas/)).not.toBeInTheDocument()
  })

  it('an offer shows the new price, the old one struck through and "Oferta"', async () => {
    mockProducts(() =>
      page([
        product({
          price: 6990,
          offer: { salePrice: 6990, previousPrice: 8990, endsAt: '2026-12-01T00:00:00Z' },
        }),
      ]),
    )
    open('/catalog')
    const card = (await screen.findByRole('heading', { name: 'Frieren, Vol. 11' })).closest(
      'article',
    )!
    expect(within(card).getByText('$6.990')).toHaveClass('text-destructive')
    const before = within(card).getByText('$8.990')
    expect(before).toHaveClass('line-through')
    expect(before.textContent).toBe('Antes $8.990')
    expect(within(card).getByText('Oferta')).toBeVisible()
  })

  it('sold out: "Agotado", grey price and "Avisarme" in place of the cart', async () => {
    mockProducts(() => page([product({ available: false })]))
    open('/catalog')
    const card = (await screen.findByRole('heading', { name: 'Frieren, Vol. 11' })).closest(
      'article',
    )!
    expect(within(card).getByText('Agotado')).toBeVisible()
    expect(within(card).getByText('$8.990')).toHaveClass('line-through', 'text-muted-foreground')
    expect(within(card).getByRole('button', { name: /^Avisarme/ })).toBeVisible()
    expect(
      within(card).queryByRole('button', { name: /Añadir al carrito/ }),
    ).not.toBeInTheDocument()
  })

  it('"Avisarme" sends a visitor to sign in and back to this list', async () => {
    mockProducts(() => page([product({ available: false })]))
    const router = open('/catalog?sort=title')
    await userEvent.click(await screen.findByRole('button', { name: /^Avisarme/ }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
    expect(router.state.location.search).toBe('?redirect=%2Fcatalog%3Fsort%3Dtitle')
  })

  it('"Avisarme" joins the wishlist and fills the heart', async () => {
    mockProducts(() => page([product({ available: false })]))
    wishlisted([])
    let saved: string | null = null
    server.use(
      http.put('/api/v1/users/me/wishlist-items/:id', ({ params }) => {
        saved = String(params.id)
        return new HttpResponse(null, { status: 204 })
      }),
    )
    open('/catalog')
    await userEvent.click(await screen.findByRole('button', { name: /^Avisarme/ }))

    expect(await screen.findByRole('button', { name: 'Te avisaremos' })).toHaveAttribute(
      'aria-disabled',
      'true',
    )
    expect(saved).toBe('p-1')
    expect(
      screen.getByRole('button', { name: 'Guardar Frieren, Vol. 11 en la lista de deseos' }),
    ).toHaveAttribute('aria-pressed', 'true')
  })

  it('adding to the cart works from the card', async () => {
    let added: unknown = null
    server.use(
      http.post('/api/v1/guest-carts', async ({ request }) => {
        added = await request.json()
        return HttpResponse.json(
          {
            guestCartToken: 'tok',
            cart: {
              items: [
                {
                  productId: 'p-1',
                  title: 'Frieren, Vol. 11',
                  quantity: 1,
                  unitPrice: 8990,
                  subtotal: 8990,
                  status: 'AVAILABLE',
                },
              ],
              productsSubtotal: 8990,
              missingForFreeShipping: 41010,
              shippingCost: 3990,
              total: 12980,
              totalQuantity: 1,
            },
          },
          { status: 201 },
        )
      }),
    )
    open('/catalog')
    await userEvent.click(
      await screen.findByRole('button', { name: 'Añadir al carrito Frieren, Vol. 11' }),
    )
    expect(await screen.findByText('Añadido al carrito')).toBeVisible()
    expect(added).toMatchObject({ productId: 'p-1', quantity: 1 })
  })
})

describe('wishlist heart', () => {
  const two = () =>
    mockProducts(() => page([product(), product({ id: 'p-2', title: 'Dandadan, Vol. 9' })]))
  const heart = (name: string) =>
    screen.findByRole('button', { name: `Guardar ${name} en la lista de deseos` })

  it('reflects the account wishlist with one request for the whole page', async () => {
    two()
    wishlisted(['p-2'])
    open('/catalog')

    await waitFor(async () =>
      expect(await heart('Dandadan, Vol. 9')).toHaveAttribute('aria-pressed', 'true'),
    )
    expect(await heart('Frieren, Vol. 11')).toHaveAttribute('aria-pressed', 'false')
    expect(wishlistRequests).toHaveLength(1)
    expect(wishlistRequests[0].getAll('productId').sort()).toEqual(['p-1', 'p-2'])
  })

  it('a visitor has no wishlist to ask for', async () => {
    two()
    open('/catalog')
    expect(await heart('Frieren, Vol. 11')).toHaveAttribute('aria-pressed', 'false')
    expect(wishlistRequests).toHaveLength(0)
  })

  it('saves and removes a product', async () => {
    two()
    wishlisted([])
    const calls: string[] = []
    server.use(
      http.put('/api/v1/users/me/wishlist-items/:id', ({ params }) => {
        calls.push(`PUT ${String(params.id)}`)
        return new HttpResponse(null, { status: 204 })
      }),
      http.delete('/api/v1/users/me/wishlist-items/:id', ({ params }) => {
        calls.push(`DELETE ${String(params.id)}`)
        return new HttpResponse(null, { status: 204 })
      }),
    )
    open('/catalog')
    const button = await heart('Frieren, Vol. 11')

    await userEvent.click(button)
    await waitFor(() => expect(button).toHaveAttribute('aria-pressed', 'true'))
    await userEvent.click(button)
    await waitFor(() => expect(button).toHaveAttribute('aria-pressed', 'false'))
    expect(calls).toEqual(['PUT p-1', 'DELETE p-1'])
  })

  it('a visitor is sent to sign in and back to the same list', async () => {
    two()
    const router = open('/catalog?genreId=fa-1')
    await userEvent.click(await heart('Frieren, Vol. 11'))
    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
    expect(router.state.location.search).toBe('?redirect=%2Fcatalog%3FgenreId%3Dfa-1')
  })

  it('with a full wishlist it shows the message and the heart stays empty', async () => {
    two()
    wishlisted([])
    server.use(
      http.put('/api/v1/users/me/wishlist-items/:id', () =>
        problem(409, { type: 'urn:mangateca:problem:wishlist-full' }),
      ),
    )
    open('/catalog')
    const button = await heart('Frieren, Vol. 11')
    await userEvent.click(button)

    expect(
      await screen.findByText(
        'Tu lista de deseos está llena (máximo 100 productos). Quita alguno para guardar otro.',
      ),
    ).toBeVisible()
    expect(button).toHaveAttribute('aria-pressed', 'false')
  })
})

describe('collection (T8)', () => {
  const collection = {
    slug: 'coleccionismo',
    title: 'Coleccionismo',
    description: 'Ediciones de lujo para tu estantería.',
    imageUrl: 'https://img.example/c.jpg',
    position: 1,
    products: [product(), product({ id: 'p-2', title: 'Dandadan, Vol. 9' })],
  }

  it('shows a loading grid with the same spacing as the products grid', async () => {
    server.use(http.get('/api/v1/collections/coleccionismo', () => new Promise<never>(() => {})))
    open('/collections/coleccionismo')

    const grid = await screen.findByRole('list', { name: 'Cargando resultados' })
    expect(grid).toHaveAttribute('aria-busy', 'true')
    expect(grid.children).toHaveLength(8)
  })

  it('shows the text and its products in the collection order', async () => {
    wishlisted(['p-2'])
    server.use(http.get('/api/v1/collections/coleccionismo', () => HttpResponse.json(collection)))
    open('/collections/coleccionismo')

    expect(await screen.findByRole('heading', { level: 1, name: 'Coleccionismo' })).toBeVisible()
    expect(screen.getByText('Ediciones de lujo para tu estantería.')).toBeVisible()
    const titles = (await screen.findAllByRole('heading', { level: 3 })).map((h) => h.textContent)
    expect(titles).toEqual(['Frieren, Vol. 11', 'Dandadan, Vol. 9'])
    const dandadan = await screen.findByRole('button', {
      name: 'Guardar Dandadan, Vol. 9 en la lista de deseos',
    })
    await waitFor(() => expect(dandadan).toHaveAttribute('aria-pressed', 'true'))
  })

  it('an unknown collection is the 404 page', async () => {
    server.use(http.get('/api/v1/collections/nada', () => problem(404)))
    open('/collections/nada')
    expect(await screen.findByRole('heading', { name: 'No encontramos esta página' })).toBeVisible()
  })

  it('an empty collection says so', async () => {
    server.use(
      http.get('/api/v1/collections/coleccionismo', () =>
        HttpResponse.json({ ...collection, products: [], imageUrl: null }),
      ),
    )
    open('/collections/coleccionismo')
    expect(
      await screen.findByRole('heading', { name: 'Esta colección todavía no tiene títulos' }),
    ).toBeVisible()
  })
})
