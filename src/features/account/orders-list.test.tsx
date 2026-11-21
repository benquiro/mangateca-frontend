import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import { CUSTOMER, problem, renderRoutes, signedIn, visitor } from '@/test/render'
import { server } from '@/test/server'

import { ordersPage, ORDER_ID, summary } from './test-data'

function mockOrders(handler: (params: URLSearchParams) => ReturnType<typeof ordersPage>) {
  signedIn(CUSTOMER)
  const requests: URLSearchParams[] = []
  server.use(
    http.get('/api/v1/carts/me', () =>
      HttpResponse.json({
        items: [],
        productsSubtotal: 0,
        shippingCost: 0,
        total: 0,
        totalQuantity: 0,
      }),
    ),
    http.get('/api/v1/genres', () => HttpResponse.json({ content: [] })),
    http.get('/api/v1/orders', ({ request }) => {
      const params = new URL(request.url).searchParams
      requests.push(params)
      return HttpResponse.json(handler(params))
    }),
  )
  return requests
}

const manyOrders = (count: number) =>
  Array.from({ length: count }, (_, index) =>
    summary({ id: `${String(index).padStart(8, '0')}-4000-4000-8000-000000000001` }),
  )

describe('account menu', () => {
  it('lists the six sections with the current one marked, and signs out', async () => {
    mockOrders(() => ordersPage([summary()]))
    renderRoutes(routes, '/account')

    const menu = await screen.findByRole('navigation', { name: 'Menú de la cuenta' })
    expect(menu).toHaveTextContent('Camila Rojas')
    expect(menu).toHaveTextContent('camila@ejemplo.cl')
    const links = within(menu).getAllByRole('link')
    expect(links.map((link) => link.textContent)).toEqual([
      'Resumen',
      'Mis pedidos',
      'Datos personales',
      'Direcciones',
      'Lista de deseos',
      'Mis reseñas',
    ])
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/account',
      '/account/orders',
      '/account/profile',
      '/account/addresses',
      '/account/wishlist',
      '/account/reviews',
    ])
    expect(within(menu).getByRole('link', { name: 'Resumen' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(within(menu).getByRole('link', { name: 'Mis pedidos' })).not.toHaveAttribute(
      'aria-current',
    )
    expect(within(menu).getByRole('button', { name: 'Cerrar sesión' })).toBeVisible()
  })

  it('sends a visitor to sign in and back', async () => {
    visitor()
    server.use(http.get('/api/v1/genres', () => HttpResponse.json({ content: [] })))
    const router = renderRoutes(routes, '/account/orders?status=PAID')

    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
    expect(router.state.location.search).toBe(
      `?redirect=${encodeURIComponent('/account/orders?status=PAID')}`,
    )
  })
})

describe('account overview', () => {
  it('greets by first name and offers to pay the last order when it is pending', async () => {
    const requests = mockOrders(() =>
      ordersPage([summary({ status: 'PENDING_PAYMENT' })], { size: 1, total: 22 }),
    )
    renderRoutes(routes, '/account')

    expect(await screen.findByRole('heading', { level: 1, name: 'Hola, Camila' })).toBeVisible()
    const block = screen.getByRole('region', { name: 'Último pedido' })
    expect(await within(block).findByText('Pedido #3B74B152')).toBeVisible()
    expect(within(block).getByText('Pendiente de pago')).toBeVisible()
    expect(within(block).getByRole('link', { name: 'Pagar $30.960' })).toHaveAttribute(
      'href',
      `/checkout/${ORDER_ID}/payment`,
    )
    expect(within(block).queryByRole('link', { name: 'Ver detalle' })).not.toBeInTheDocument()
    expect(within(block).getByRole('link', { name: 'Ver todos' })).toHaveAttribute(
      'href',
      '/account/orders',
    )
    expect(requests.some((params) => params.get('size') === '1')).toBe(true)
  })

  it('shows "Ver detalle" for any other state', async () => {
    mockOrders(() => ordersPage([summary({ status: 'SHIPPED' })]))
    renderRoutes(routes, '/account')

    const link = await screen.findByRole('link', { name: 'Ver detalle' })
    expect(link).toHaveAttribute('href', `/account/orders/${ORDER_ID}`)
    expect(screen.getByText('Enviado')).toBeVisible()
  })

  it('offers the products to review in "¿Qué te parecieron?"', async () => {
    mockOrders(() => ordersPage([summary({ status: 'DELIVERED' })]))
    server.use(
      http.get('/api/v1/users/me/reviewable-products', () =>
        HttpResponse.json({
          content: [
            { productId: 'p-3', title: 'Berserk, Vol. 1' },
            { productId: 'p-4', title: 'Saga, Vol. 11' },
          ],
          page: { number: 0, size: 5, totalElements: 2, totalPages: 1 },
        }),
      ),
    )
    renderRoutes(routes, '/account')

    const block = await screen.findByRole('region', { name: '¿Qué te parecieron?' })
    expect(block).toHaveTextContent('Productos de pedidos entregados que aún no reseñaste.')
    expect(within(block).getByRole('link', { name: 'Mis reseñas' })).toHaveAttribute(
      'href',
      '/account/reviews',
    )
    const write = within(block).getAllByRole('link', { name: /Escribir reseña/ })
    expect(write.map((link) => link.getAttribute('href'))).toEqual([
      '/account/reviews?write=p-3',
      '/account/reviews?write=p-4',
    ])
  })

  it('hides "¿Qué te parecieron?" when nothing is left to review', async () => {
    mockOrders(() => ordersPage([summary({ status: 'DELIVERED' })]))
    renderRoutes(routes, '/account')

    await screen.findByRole('link', { name: 'Ver detalle' })
    expect(screen.queryByRole('region', { name: '¿Qué te parecieron?' })).toBeNull()
  })

  it('says there is no order yet', async () => {
    mockOrders(() => ordersPage([]))
    renderRoutes(routes, '/account')

    expect(await screen.findByText('Aún no tienes pedidos')).toBeVisible()
  })

  it('shows an error with a way to retry', async () => {
    signedIn(CUSTOMER)
    server.use(
      http.get('/api/v1/orders', () => problem(500)),
      http.get('/api/v1/genres', () => HttpResponse.json({ content: [] })),
    )
    renderRoutes(routes, '/account')

    const alert = await screen.findByRole('alert')
    expect(within(alert).getByRole('button', { name: 'Reintentar' })).toBeVisible()
  })
})

describe('orders list', () => {
  it('shows number, date, units, state, total and a link per order', async () => {
    mockOrders(() =>
      ordersPage([
        summary({ totalQuantity: 1 }),
        summary({ id: 'aaaa1111-4000-4000-8000-000000000002', status: 'DELIVERED' }),
      ]),
    )
    renderRoutes(routes, '/account/orders')

    const list = (await screen.findByText('Pedido #3B74B152')).closest('ul')!
    const rows = within(list).getAllByRole('listitem')
    const first = within(rows[0])
    expect(first.getByRole('link')).toHaveAttribute('href', `/account/orders/${ORDER_ID}`)
    expect(first.getByText('Pedido #3B74B152')).toBeVisible()
    expect(rows[0]).toHaveTextContent(/\d{1,2} \S+ 20\d\d · 1 producto(?!s)/)
    expect(first.getByText('Pagado')).toBeVisible()
    expect(first.getByText('$30.960')).toBeVisible()
    expect(within(rows[1]).getByText('Pedido #AAAA1111')).toBeVisible()
    expect(within(rows[1]).getByText('Entregado')).toBeVisible()
  })

  it('a pending order says until when it can be paid; the others and expired ones do not', async () => {
    const future = new Date(Date.now() + 20 * 60_000).toISOString()
    const past = new Date(Date.now() - 60_000).toISOString()
    mockOrders(() =>
      ordersPage(
        [
          summary({
            id: '00000001-4000-4000-8000-000000000001',
            status: 'PENDING_PAYMENT',
            paymentDeadline: future,
          }),
          summary({
            id: '00000002-4000-4000-8000-000000000001',
            status: 'PENDING_PAYMENT',
            paymentDeadline: past,
          }),
          summary({
            id: '00000003-4000-4000-8000-000000000001',
            status: 'PAID',
            paymentDeadline: future,
          }),
        ],
        { size: 3, total: 3 },
      ),
    )
    renderRoutes(routes, '/account/orders')

    await screen.findByText('Pedido #00000001')
    expect(screen.getAllByText(/^Págalo antes de las \d{2}:\d{2}$/)).toHaveLength(1)
  })

  it('pages the 22 orders of the main customer in two pages', async () => {
    const all = manyOrders(22)
    const requests = mockOrders((params) => {
      const page = Number(params.get('page') ?? 0)
      const size = Number(params.get('size') ?? 20)
      return ordersPage(all.slice(page * size, page * size + size), { page, size, total: 22 })
    })
    const router = renderRoutes(routes, '/account/orders')

    await screen.findByText('Pedido #00000000')
    expect(screen.getAllByRole('link', { name: /Pedido #/ })).toHaveLength(20)
    await userEvent.click(screen.getByRole('button', { name: 'Página 2' }))

    await screen.findByText('Pedido #00000020')
    expect(screen.getAllByRole('link', { name: /Pedido #/ })).toHaveLength(2)
    expect(requests.at(-1)?.get('page')).toBe('1')
    expect(router.state.location.search).toBe('?page=2')
  })

  it.each([
    ['Pendientes de pago', 'PENDING_PAYMENT'],
    ['Pagados', 'PAID'],
    ['Enviados', 'SHIPPED'],
    ['Entregados', 'DELIVERED'],
    ['Cancelados', 'CANCELLED'],
  ])('filters by "%s" with status=%s and goes back to the first page', async (label, status) => {
    const requests = mockOrders(() => ordersPage([summary()], { total: 40 }))
    const router = renderRoutes(routes, '/account/orders?page=2')

    const filters = await screen.findByRole('group', { name: 'Filtrar por estado' })
    expect(within(filters).getByRole('button', { name: 'Todos' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await userEvent.click(within(filters).getByRole('button', { name: label }))

    await waitFor(() => expect(requests.at(-1)?.get('status')).toBe(status))
    expect(requests.at(-1)?.get('page')).toBe('0')
    expect(router.state.location.search).toBe(`?status=${status}`)
    expect(within(filters).getByRole('button', { name: label })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    await userEvent.click(within(filters).getByRole('button', { name: 'Todos' }))
    await waitFor(() => expect(requests.at(-1)?.has('status')).toBe(false))
  })

  it('keeps the filters when a state has no orders', async () => {
    mockOrders(() => ordersPage([], { total: 0 }))
    renderRoutes(routes, '/account/orders?status=CANCELLED')

    expect(await screen.findByText('No tienes pedidos con este estado.')).toBeVisible()
    expect(screen.getByRole('group', { name: 'Filtrar por estado' })).toBeVisible()
    expect(screen.queryByText('Aún no tienes pedidos')).not.toBeInTheDocument()
  })

  it('without any order shows the invitation and no filters', async () => {
    mockOrders(() => ordersPage([]))
    renderRoutes(routes, '/account/orders')

    expect(await screen.findByRole('heading', { name: 'Aún no tienes pedidos' })).toBeVisible()
    expect(screen.getByText('Cuando compres algo, lo verás aquí.')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Ver novedades' })).toHaveAttribute(
      'href',
      '/catalog?sort=createdAt,desc',
    )
    expect(screen.queryByRole('group', { name: 'Filtrar por estado' })).not.toBeInTheDocument()
  })

  it('shows the load error with "Reintentar"', async () => {
    signedIn(CUSTOMER)
    let calls = 0
    server.use(
      http.get('/api/v1/genres', () => HttpResponse.json({ content: [] })),
      http.get('/api/v1/orders', () =>
        ++calls === 1 ? problem(500) : HttpResponse.json(ordersPage([summary()])),
      ),
    )
    renderRoutes(routes, '/account/orders')

    await userEvent.click(await screen.findByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByText('Pedido #3B74B152')).toBeVisible()
  })
})
