import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import { adminCounters } from '@/test/admin'
import { ADMIN, problem, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString()

const base = {
  customerId: 'u-9',
  customerName: 'Camila Rojas',
  customerEmail: 'camila@ejemplo.cl',
  productsSubtotal: 30000,
  shippingCost: 3800,
  cancellationReason: null,
}
const waiting = {
  ...base,
  id: 'f0c18b78-1111-4111-8111-111111111111',
  createdAt: '2026-11-15T22:18:00',
  status: 'PAID',
  total: 33800,
  totalQuantity: 3,
}
// Created 60 hours ago: late. The next one, 5 hours ago: still on time.
const late = { ...waiting, id: 'a1000000-2222-4222-8222-222222222222', createdAt: hoursAgo(60) }
const fresh = { ...waiting, id: 'a2000000-3333-4333-8333-333333333333', createdAt: hoursAgo(5) }
const byCustomer = {
  ...base,
  id: 'b1000000-4444-4444-8444-444444444444',
  createdAt: hoursAgo(80),
  status: 'CANCELLED',
  cancellationReason: 'CUSTOMER',
  total: 8990,
  totalQuantity: 1,
}
const expired = {
  ...byCustomer,
  id: 'b2000000-5555-4555-8555-555555555555',
  cancellationReason: 'EXPIRED',
}
const byAdmin = {
  ...byCustomer,
  id: 'b3000000-6666-4666-8666-666666666666',
  cancellationReason: 'ADMIN',
}

function pageOf(content: unknown[], totalElements = content.length, number = 0) {
  return {
    content,
    page: { number, size: 25, totalElements, totalPages: Math.ceil(totalElements / 25) },
  }
}

/** `GET /admin/orders` answers `reply`; the requests are kept to check the query asked. */
function ordersApi(reply: (params: URLSearchParams) => unknown) {
  const requests: URLSearchParams[] = []
  server.use(
    http.get('/api/v1/admin/orders', ({ request }) => {
      const params = new URL(request.url).searchParams
      requests.push(params)
      return HttpResponse.json(reply(params) as object)
    }),
  )
  return requests
}

async function renderOrders(route = '/admin/orders') {
  signedIn(ADMIN)
  adminCounters()
  const router = renderRoutes(routes, route)
  await screen.findByRole('heading', { level: 1, name: 'Pedidos' })
  return router
}

const last = (requests: URLSearchParams[]) => requests[requests.length - 1]

describe('A5 · Pedidos', () => {
  it('shows each order in its row and opens its detail from the whole row', async () => {
    ordersApi(() => pageOf([waiting]))
    await renderOrders()

    const link = await screen.findByRole('link', { name: '#F0C18B78' })
    expect(link).toHaveAttribute('href', '/admin/orders/f0c18b78-1111-4111-8111-111111111111')
    const cells = within(link.closest('tr')!).getAllByRole('cell')
    expect(cells[1]).toHaveTextContent('15 nov. 2026')
    expect(cells[1]).toHaveTextContent('22:18')
    expect(cells[2]).toHaveTextContent('Camila Rojas')
    expect(cells[2]).toHaveTextContent('camila@ejemplo.cl')
    expect(cells[3]).toHaveTextContent('3')
    expect(cells[4]).toHaveTextContent('$33.800')
    expect(cells[5]).toHaveTextContent('Pagado')
    for (const name of ['Pedido', 'Fecha', 'Cliente', 'Unidades', 'Total', 'Estado']) {
      expect(screen.getByRole('columnheader', { name })).toBeInTheDocument()
    }
  })

  it('counts the orders: "pedidos" without filters, "resultados" with them', async () => {
    const requests = ordersApi((params) =>
      pageOf([waiting, late, fresh], params.has('status') ? 2 : 3),
    )
    const router = await renderOrders()
    expect(await screen.findByText('3 pedidos')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('3 pedidos')

    await userEvent.click(screen.getByRole('button', { name: /^Enviados/ }))
    expect(await screen.findByText('2 resultados')).toBeInTheDocument()
    expect(last(requests).get('status')).toBe('SHIPPED')
    expect(router.state.location.search).toBe('?status=SHIPPED')
  })

  it('filters by status with the counters of the pending orders on its segments', async () => {
    const requests = ordersApi(() => pageOf([waiting]))
    await renderOrders()

    expect(await screen.findByRole('button', { name: 'Por enviar 8' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Esperando pago 3' })).toBeInTheDocument()
    for (const name of ['Todos', 'Enviados', 'Entregados', 'Cancelados']) {
      expect(screen.getByRole('button', { name })).toBeInTheDocument()
    }
    expect(last(requests).has('status')).toBe(false)
    expect(last(requests).get('size')).toBe('25')

    await userEvent.click(screen.getByRole('button', { name: 'Esperando pago 3' }))
    await waitFor(() => expect(last(requests).get('status')).toBe('PENDING_PAYMENT'))
    await userEvent.click(screen.getByRole('button', { name: 'Todos' }))
    await waitFor(() => expect(last(requests).has('status')).toBe(false))
  })

  it('opens on "Por enviar" when the Panel links with ?status=PAID', async () => {
    const requests = ordersApi(() => pageOf([waiting]))
    await renderOrders('/admin/orders?status=PAID')

    expect(await screen.findByRole('button', { name: 'Por enviar 8' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(last(requests).get('status')).toBe('PAID')
  })

  it('searches the customer by email once the typing stops, and arrives filled from ?customer=', async () => {
    const requests = ordersApi(() => pageOf([waiting]))
    await renderOrders()

    await userEvent.type(screen.getByRole('searchbox', { name: 'Buscar por cliente' }), 'camila@')
    await waitFor(() => expect(last(requests).get('customer')).toBe('camila@'))
    expect(requests.filter((params) => params.has('customer'))).toHaveLength(1)
    expect(screen.getByPlaceholderText('Correo del cliente')).toBeInTheDocument()
  })

  it('arrives with the customer filled in from the URL', async () => {
    const requests = ordersApi(() => pageOf([waiting]))
    await renderOrders('/admin/orders?customer=camila%40ejemplo.cl')

    expect(screen.getByRole('searchbox', { name: 'Buscar por cliente' })).toHaveValue(
      'camila@ejemplo.cl',
    )
    await waitFor(() => expect(last(requests).get('customer')).toBe('camila@ejemplo.cl'))
  })

  it('filters by dates with native date fields', async () => {
    const requests = ordersApi(() => pageOf([waiting]))
    const router = await renderOrders()

    const from = screen.getByLabelText('Desde')
    const to = screen.getByLabelText('Hasta')
    expect(from).toHaveAttribute('type', 'date')
    expect(to).toHaveAttribute('type', 'date')
    fireEvent.change(from, { target: { value: '2026-11-01' } })
    await waitFor(() => expect(last(requests).get('from')).toBe('2026-11-01'))
    fireEvent.change(to, { target: { value: '2026-11-15' } })
    await waitFor(() => expect(last(requests).get('to')).toBe('2026-11-15'))
    expect(router.state.location.search).toBe('?from=2026-11-01&to=2026-11-15')
  })

  it('does not ask when "Desde" is after "Hasta" and says so under "Desde"', async () => {
    const requests = ordersApi(() => pageOf([waiting]))
    await renderOrders('/admin/orders?from=2026-11-20&to=2026-11-10')

    const message = 'Revisa las fechas: "Desde" no puede ser posterior a "Hasta".'
    expect(await screen.findByText(message)).toBeInTheDocument()
    expect(screen.getByLabelText('Desde')).toHaveAccessibleDescription(message)
    expect(requests).toHaveLength(0)
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('ignores values in the URL the API would reject', async () => {
    const requests = ordersApi(() => pageOf([waiting]))
    await renderOrders('/admin/orders?status=NOPE&from=ayer&to=2026-13-45')

    await screen.findByRole('link', { name: '#F0C18B78' })
    expect(last(requests).has('status')).toBe(false)
    expect(last(requests).has('from')).toBe(false)
  })

  it('clears every filter with "Limpiar filtros", which only shows while one is set', async () => {
    const requests = ordersApi(() => pageOf([waiting]))
    const router = await renderOrders()
    expect(screen.queryByRole('button', { name: 'Limpiar filtros' })).not.toBeInTheDocument()

    router.navigate('/admin/orders?status=PAID&from=2026-11-01&page=2')
    await userEvent.click(await screen.findByRole('button', { name: 'Limpiar filtros' }))

    await waitFor(() => expect(router.state.location.search).toBe(''))
    await waitFor(() => expect(last(requests).has('status')).toBe(false))
    expect(screen.getByLabelText('Desde')).toHaveValue('')
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Pedidos' })).toHaveFocus())
  })

  it('pages 25 at a time and starts again from page one when a filter changes', async () => {
    const requests = ordersApi((params) => pageOf([waiting], 60, Number(params.get('page') ?? 0)))
    const router = await renderOrders('/admin/orders?page=2')

    expect(await screen.findByText('26–50 de 60')).toBeInTheDocument()
    expect(last(requests).get('page')).toBe('1')
    expect(screen.getByText('Página 2 de 3')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Enviados' }))
    await waitFor(() => expect(router.state.location.search).toBe('?status=SHIPPED'))
    expect(last(requests).get('page')).toBeNull()
  })

  it('flags a paid order that has waited more than a day, and only that one', async () => {
    ordersApi(() => pageOf([late, fresh, byCustomer]))
    await renderOrders()

    const rows = within(await screen.findByRole('table'))
      .getAllByRole('row')
      .slice(1)
    const status = (row: HTMLElement) => within(row).getAllByRole('cell')[5]
    expect(within(status(rows[0])).getByText('Hace 2 días')).toBeInTheDocument()
    expect(within(status(rows[1])).queryByText(/^Hace/)).not.toBeInTheDocument()
    expect(within(status(rows[2])).queryByText(/^Hace/)).not.toBeInTheDocument()
  })

  it('says under a cancelled order who or what cancelled it', async () => {
    ordersApi(() => pageOf([byCustomer, expired, byAdmin]))
    await renderOrders()

    const rows = within(await screen.findByRole('table'))
      .getAllByRole('row')
      .slice(1)
    const status = (row: HTMLElement) => within(row).getAllByRole('cell')[5]
    expect(status(rows[0])).toHaveTextContent('Cancelado por el cliente')
    expect(status(rows[1])).toHaveTextContent('Venció el plazo de pago')
    expect(status(rows[2])).toHaveTextContent('Cancelado por la administración')
  })

  it('repeats the status under the order number, where narrow screens read it', async () => {
    ordersApi(() => pageOf([late]))
    await renderOrders()

    const first = within(
      await screen.findByRole('link', { name: '#A1000000' }).then((l) => l.closest('td')!),
    )
    expect(first.getByText('Pagado')).toBeInTheDocument()
    expect(first.getByText('Hace 2 días')).toBeInTheDocument()
  })

  it('shows the empty state when there are no orders at all', async () => {
    ordersApi(() => pageOf([]))
    await renderOrders()

    expect(await screen.findByText('Aún no hay pedidos')).toBeInTheDocument()
    expect(
      screen.getByText('Cuando un cliente compre en la tienda, su pedido aparecerá aquí.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Limpiar filtros' })).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Sin pedidos')
  })

  it('shows "Ningún pedido coincide" with a way out when the filters leave nothing', async () => {
    ordersApi(() => pageOf([]))
    const router = await renderOrders('/admin/orders?status=SHIPPED')

    expect(await screen.findByText('Ningún pedido coincide')).toBeInTheDocument()
    expect(
      screen.getByText('Prueba con otro cliente, otras fechas o quita algún filtro.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Sin resultados')

    const table = screen.getByRole('region', { name: 'Pedidos' })
    await userEvent.click(within(table).getByRole('button', { name: 'Limpiar filtros' }))
    await waitFor(() => expect(router.state.location.search).toBe(''))
  })

  it('shows the load error with "Reintentar"', async () => {
    let calls = 0
    server.use(
      http.get('/api/v1/admin/orders', () => {
        calls += 1
        return calls === 1 ? problem(500) : HttpResponse.json(pageOf([waiting]))
      }),
    )
    await renderOrders()

    await userEvent.click(await screen.findByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByRole('link', { name: '#F0C18B78' })).toBeInTheDocument()
  })
})
