import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import { adminCounters, productOffers } from '@/test/admin'
import { ADMIN, problem, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

const page = (content: unknown[], totalElements = content.length, number = 0, size = 20) => ({
  content,
  page: { number, size, totalElements, totalPages: Math.max(1, Math.ceil(totalElements / size)) },
})

const detail = {
  id: 'p-1',
  title: 'Frieren',
  volumeNumber: 11,
  type: 'MANGA',
  status: 'DRAFT',
  version: 3,
  coverUrl: 'https://example.com/frieren.jpg',
  synopsis: 'Una elfa mira atrás.',
  authors: [{ id: 'a-1', name: 'Kanehito Yamada' }],
  genres: [{ id: 'g-1', name: 'Fantasía' }],
  images: [],
  publisher: { id: 'pub-1', name: 'Norma' },
  series: null,
  price: 8990,
  offer: null,
  isbn: null,
  language: 'Español',
  pageCount: 192,
  publicationDate: '2025-06-01',
  createdAt: '2026-01-03T10:00:00Z',
  firstPublishedAt: null,
  updatedAt: '2026-11-10T10:00:00Z',
}

const code = (type: string) => ({ type: `urn:mangateca:problem:${type}` })

const movement = (overrides: Record<string, unknown> = {}) => ({
  id: 'm-1',
  createdAt: '2026-11-16T12:30:00Z',
  delta: 12,
  quantityAfter: 23,
  reason: 'RESTOCK',
  note: 'Factura 4521 de Norma',
  adminId: 'u-2',
  adminEmail: 'martina@mangateca.cl',
  orderId: null,
  ...overrides,
})

interface State {
  quantity: number
  version: number
  movements: unknown[]
  posts: Record<string, unknown>[]
  stockGets: number
  moveQueries: URLSearchParams[]
}

/** The product with its stock; a successful adjustment moves the quantity and the version, as the API does. */
function stockApi(initial: Partial<State> = {}) {
  const state: State = {
    quantity: 23,
    version: 7,
    movements: [movement()],
    posts: [],
    stockGets: 0,
    moveQueries: [],
    ...initial,
  }
  server.use(
    http.get('/api/v1/admin/publishers', () => HttpResponse.json(page([]))),
    http.get('/api/v1/admin/series', () => HttpResponse.json(page([]))),
    http.get('/api/v1/admin/genres', () => HttpResponse.json(page([]))),
    http.get('/api/v1/admin/products', () => HttpResponse.json(page([]))),
    http.get('/api/v1/admin/products/p-1', () => HttpResponse.json(detail)),
    http.get('/api/v1/admin/products/p-1/stock', () => {
      state.stockGets += 1
      return HttpResponse.json({
        productId: 'p-1',
        quantity: state.quantity,
        lowStock: state.quantity <= 5,
        updatedAt: '2026-11-16T12:30:00Z',
        version: state.version,
      })
    }),
    http.get('/api/v1/admin/products/p-1/stock-movements', ({ request }) => {
      const params = new URL(request.url).searchParams
      state.moveQueries.push(params)
      return HttpResponse.json(
        page(state.movements, state.movements.length, Number(params.get('page') ?? 0)),
      )
    }),
    http.post('/api/v1/admin/products/p-1/stock-movements', async ({ request }) => {
      const body = (await request.json()) as { delta: number; reason: string; note?: string }
      state.posts.push(body)
      state.quantity += body.delta
      state.version += 1
      state.movements = [
        movement({
          id: 'm-new',
          delta: body.delta,
          quantityAfter: state.quantity,
          reason: body.reason,
          note: body.note ?? null,
        }),
        ...state.movements,
      ]
      return HttpResponse.json(state.movements[0] as object, { status: 201 })
    }),
  )
  return state
}

async function renderStock() {
  signedIn(ADMIN)
  adminCounters()
  productOffers()
  const user = userEvent.setup()
  renderRoutes(routes, '/admin/products/p-1')
  await screen.findByRole('heading', { level: 1, name: 'Frieren 11' })
  await user.click(await screen.findByRole('tab', { name: /^Stock/ }))
  return user
}

const units = () => screen.getByRole('spinbutton', { name: 'Unidades' })
const apply = () => screen.getByRole('button', { name: 'Aplicar ajuste' })

describe('A3 · Pestaña Stock', () => {
  it('keeps its own heading and has no "Cancelar" in the tab (only the Inventory dialog has one)', async () => {
    stockApi()
    await renderStock()
    expect(await screen.findByRole('heading', { name: 'Ajustar stock' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Cancelar' })).not.toBeInTheDocument()
  })

  it('opens on the Stock tab when the URL says ?tab=stock (the Inventory link)', async () => {
    stockApi()
    signedIn(ADMIN)
    adminCounters()
    productOffers()
    renderRoutes(routes, '/admin/products/p-1?tab=stock')
    expect(await screen.findByRole('tab', { name: /^Stock/ })).toHaveAttribute(
      'aria-selected',
      'true',
    )
  })

  it('opens on Datos for any other tab value', async () => {
    stockApi()
    signedIn(ADMIN)
    adminCounters()
    productOffers()
    renderRoutes(routes, '/admin/products/p-1?tab=nope')
    expect(await screen.findByRole('tab', { name: 'Datos' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
  })

  it('shows the quantity in the tab label', async () => {
    stockApi()
    signedIn(ADMIN)
    adminCounters()
    productOffers()
    renderRoutes(routes, '/admin/products/p-1')
    expect(await screen.findByRole('tab', { name: 'Stock 23' })).toBeInTheDocument()
  })

  it.each([
    [23, 'Disponible', '23', 'unidades'],
    [3, 'Stock bajo', '3', 'unidades'],
    [1, 'Stock bajo', '1', 'unidad'],
    [0, 'Agotado', '0', 'unidades'],
  ])('with %i in stock it is "%s"', async (quantity, label, figure, unit) => {
    stockApi({ quantity })
    await renderStock()
    const section = screen.getByRole('region', { name: 'Stock actual' })
    expect(await within(section).findByText(figure, { selector: 'span' })).toBeInTheDocument()
    expect(within(section).getByText(unit)).toBeInTheDocument()
    expect(within(section).getByText(label)).toBeInTheDocument()
    expect(within(section).getByText(/Actualizado el 16 nov\. 2026/)).toBeInTheDocument()
    expect(within(section).getByText(/Stock bajo con 5 unidades o menos\./)).toBeInTheDocument()
  })

  it('lists the movements with what changed, what is left and who did it', async () => {
    stockApi({
      movements: [
        movement(),
        movement({
          id: 'm-2',
          reason: 'ORDER',
          delta: -2,
          quantityAfter: 11,
          note: null,
          adminEmail: null,
          adminId: null,
          orderId: '5eed0000-aaaa-bbbb-cccc-000000000001',
        }),
        movement({ id: 'm-3', reason: 'LOSS', delta: -1, quantityAfter: 13, note: null }),
      ],
    })
    await renderStock()
    const history = await screen.findByRole('table', { name: 'Historial' })
    const [first, second, third] = within(history).getAllByRole('row').slice(1)

    expect(within(first).getByText('Reposición')).toBeInTheDocument()
    expect(within(first).getByText('Factura 4521 de Norma')).toBeInTheDocument()
    expect(within(first).getByText('+12')).toHaveClass('text-trend-up')
    expect(within(first).getByText('23')).toBeInTheDocument()
    expect(within(first).getByText('martina@mangateca.cl')).toBeInTheDocument()

    expect(within(second).getByText('Venta')).toBeInTheDocument()
    expect(within(second).getByText('−2')).toHaveClass('text-trend-down')
    expect(within(second).getByRole('link', { name: /Pedido #5EED0000/ })).toHaveAttribute(
      'href',
      '/admin/orders/5eed0000-aaaa-bbbb-cccc-000000000001',
    )
    expect(within(third).getByText('Pérdida')).toBeInTheDocument()
  })

  it('says so when the product has no movements yet', async () => {
    stockApi({ quantity: 0, movements: [] })
    await renderStock()
    expect(await screen.findByText('Todavía no hay movimientos')).toBeInTheDocument()
    expect(
      screen.getByText(
        'Un producto nuevo empieza con 0 unidades. Suma las primeras con una reposición.',
      ),
    ).toBeInTheDocument()
  })

  it('pages the history', async () => {
    const user = userEvent.setup()
    const state = stockApi()
    server.use(
      http.get('/api/v1/admin/products/p-1/stock-movements', ({ request }) => {
        const params = new URL(request.url).searchParams
        state.moveQueries.push(params)
        const number = Number(params.get('page') ?? 0)
        return HttpResponse.json(page([movement({ id: `m-${number}` })], 45, number))
      }),
    )
    signedIn(ADMIN)
    adminCounters()
    productOffers()
    renderRoutes(routes, '/admin/products/p-1')
    await user.click(await screen.findByRole('tab', { name: /^Stock/ }))
    expect(await screen.findByText('1–20 de 45')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Siguiente' }))
    expect(await screen.findByText('21–40 de 45')).toBeInTheDocument()
    expect(state.moveQueries.at(-1)?.get('page')).toBe('1')
  })

  it('previews the result and adds a restock', async () => {
    const state = stockApi()
    const user = await renderStock()
    await screen.findByRole('table', { name: 'Historial' })
    expect(screen.getByRole('radio', { name: /Reposición/ })).toBeChecked()
    expect(screen.queryByRole('button', { name: 'Sumar' })).not.toBeInTheDocument()
    expect(screen.getByText('Cuántas unidades sumas o restas.')).toBeInTheDocument()

    await user.type(units(), '5')
    expect(screen.getByText('28 unidades')).toBeInTheDocument()
    await user.type(screen.getByRole('textbox', { name: /Nota/ }), 'Factura 4600')
    await user.click(apply())

    expect(await screen.findByText('Stock actualizado: 28 unidades')).toBeInTheDocument()
    expect(state.posts).toEqual([{ delta: 5, reason: 'RESTOCK', note: 'Factura 4600', version: 7 }])
    // The figure, the tab and the history follow, and the form is empty again.
    expect(await screen.findByRole('tab', { name: 'Stock 28' })).toBeInTheDocument()
    expect(
      await within(await screen.findByRole('table', { name: 'Historial' })).findByText(
        'Factura 4600',
      ),
    ).toBeInTheDocument()
    expect(units()).toHaveValue(null)
  })

  it('subtracts with a loss, and with a correction when "Restar" is chosen', async () => {
    const state = stockApi()
    const user = await renderStock()
    await screen.findByRole('table', { name: 'Historial' })

    await user.click(screen.getByRole('radio', { name: /Pérdida/ }))
    await user.type(units(), '2')
    expect(screen.getByText('21 unidades')).toBeInTheDocument()
    await user.click(apply())
    await waitFor(() => expect(state.posts).toHaveLength(1))
    expect(state.posts[0]).toMatchObject({ delta: -2, reason: 'LOSS', version: 7 })
    await screen.findByRole('tab', { name: 'Stock 21' })

    await user.click(screen.getByRole('radio', { name: /Corrección/ }))
    expect(screen.getByRole('button', { name: 'Sumar' })).toHaveAttribute('aria-pressed', 'true')
    await user.click(screen.getByRole('button', { name: 'Restar' }))
    await user.type(units(), '1')
    await user.click(apply())
    await waitFor(() => expect(state.posts).toHaveLength(2))
    expect(state.posts[1]).toMatchObject({ delta: -1, reason: 'CORRECTION', version: 8 })
  })

  it('adds with a correction when "Sumar" is chosen', async () => {
    const state = stockApi()
    const user = await renderStock()
    await screen.findByRole('table', { name: 'Historial' })
    await user.click(screen.getByRole('radio', { name: /Corrección/ }))
    await user.type(units(), '4')
    await user.click(apply())
    await waitFor(() =>
      expect(state.posts).toEqual([{ delta: 4, reason: 'CORRECTION', version: 7 }]),
    )
  })

  it('asks for a sensible number of units before sending anything', async () => {
    const state = stockApi()
    const user = await renderStock()
    await screen.findByRole('table', { name: 'Historial' })

    await user.click(apply())
    expect(
      await screen.findByText('Escribe cuántas unidades, un número mayor que 0.'),
    ).toBeInTheDocument()
    expect(units()).toHaveFocus()

    await user.type(units(), '100001')
    await user.click(apply())
    expect(await screen.findByText('Hasta 100.000 unidades por ajuste.')).toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: /Pérdida/ }))
    await user.clear(units())
    await user.type(units(), '30')
    expect(screen.getByText('Solo hay 23 unidades.')).toBeInTheDocument()
    await user.click(apply())
    expect(
      await screen.findByText('No puedes restar 30: solo hay 23 unidades.'),
    ).toBeInTheDocument()
    expect(state.posts).toEqual([])
  })

  it('on stale-stock-version asks to reload and shows the new quantity after "Recargar"', async () => {
    const state = stockApi()
    server.use(
      http.post('/api/v1/admin/products/p-1/stock-movements', () =>
        problem(409, code('stale-stock-version')),
      ),
    )
    const user = await renderStock()
    await screen.findByRole('table', { name: 'Historial' })
    await user.type(units(), '5')
    await user.click(apply())

    const notice = await screen.findByRole('alert')
    expect(notice).toHaveTextContent(
      'El stock cambió mientras hacías el ajuste. Recarga para ver la cantidad actual.',
    )
    state.quantity = 20
    state.version = 8
    await user.click(within(notice).getByRole('button', { name: 'Recargar' }))
    expect(await screen.findByRole('tab', { name: 'Stock 20' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(units()).toHaveValue(5)
  })

  it('puts insufficient-stock under the units', async () => {
    const user = userEvent.setup()
    stockApi()
    server.use(
      http.post('/api/v1/admin/products/p-1/stock-movements', () =>
        problem(409, code('insufficient-stock')),
      ),
    )
    signedIn(ADMIN)
    adminCounters()
    productOffers()
    renderRoutes(routes, '/admin/products/p-1')
    await user.click(await screen.findByRole('tab', { name: /^Stock/ }))
    await screen.findByRole('table', { name: 'Historial' })
    await user.click(screen.getByRole('radio', { name: /Pérdida/ }))
    await user.type(units(), '2')
    await user.click(apply())
    await waitFor(() =>
      expect(units()).toHaveAccessibleDescription('Con este ajuste el stock quedaría bajo cero.'),
    )
    expect(units()).toHaveAttribute('aria-invalid', 'true')
  })

  it('shows the generic error when the adjustment fails for another reason', async () => {
    const user = userEvent.setup()
    stockApi()
    server.use(http.post('/api/v1/admin/products/p-1/stock-movements', () => problem(500)))
    signedIn(ADMIN)
    adminCounters()
    productOffers()
    renderRoutes(routes, '/admin/products/p-1')
    await user.click(await screen.findByRole('tab', { name: /^Stock/ }))
    await screen.findByRole('table', { name: 'Historial' })
    await user.type(units(), '2')
    await user.click(apply())
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.',
    )
    expect(units()).toHaveValue(2)
  })

  it('shows an error with "Reintentar" when the stock does not load', async () => {
    const user = userEvent.setup()
    stockApi()
    let fail = true
    server.use(
      http.get('/api/v1/admin/products/p-1/stock', () =>
        fail
          ? problem(500)
          : HttpResponse.json({
              productId: 'p-1',
              quantity: 23,
              lowStock: false,
              updatedAt: '2026-11-16T12:30:00Z',
              version: 7,
            }),
      ),
    )
    signedIn(ADMIN)
    adminCounters()
    productOffers()
    renderRoutes(routes, '/admin/products/p-1')
    await user.click(await screen.findByRole('tab', { name: /^Stock/ }))
    const retry = await screen.findByRole('button', { name: 'Reintentar' })
    fail = false
    await user.click(retry)
    expect(await screen.findByRole('button', { name: 'Aplicar ajuste' })).toBeInTheDocument()
  })
})
