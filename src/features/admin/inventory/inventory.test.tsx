import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import { adminCounters } from '@/test/admin'
import { ADMIN, problem, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

const today = new Date()
const daysAgo = (days: number) =>
  new Date(today.getFullYear(), today.getMonth(), today.getDate() - days, 10)

const berserk = {
  productId: 'p-1',
  title: 'Berserk 40',
  quantity: 0,
  lowStock: true,
  status: 'PUBLISHED',
  version: 2,
  lastMovementAt: daysAgo(0).toISOString(),
}
const dandadan = {
  ...berserk,
  productId: 'p-2',
  title: 'Dandadan 13',
  status: 'DRAFT',
  lastMovementAt: null,
}
const chainsaw = {
  ...berserk,
  productId: 'p-3',
  title: 'Chainsaw Man 14',
  quantity: 2,
  lastMovementAt: daysAgo(1).toISOString(),
}
const frieren = {
  ...berserk,
  productId: 'p-4',
  title: 'Frieren 11',
  quantity: 23,
  lowStock: false,
  status: 'UNPUBLISHED',
  lastMovementAt: '2026-11-02T10:00:00',
}

const report = {
  threshold: 5,
  lowStockCount: 31,
  outOfStockCount: 2,
  totalUnits: 18420,
  products: [],
}

function pageOf(content: unknown[], totalElements = content.length, number = 0) {
  return {
    content,
    page: { number, size: 25, totalElements, totalPages: Math.ceil(totalElements / 25) },
  }
}

/** `GET /admin/stock-levels` answers `reply`; the requests are kept to check the query asked. */
function stockApi(
  reply: (params: URLSearchParams) => unknown,
  reportReply: () => Response = () => HttpResponse.json(report),
) {
  const requests: URLSearchParams[] = []
  server.use(
    http.get('/api/v1/admin/stock-levels', ({ request }) => {
      const params = new URL(request.url).searchParams
      requests.push(params)
      return HttpResponse.json(reply(params) as object)
    }),
    http.get('/api/v1/admin/reports/low-stock-products', () => reportReply()),
  )
  return requests
}

async function renderInventory(route = '/admin/inventory') {
  signedIn(ADMIN)
  adminCounters()
  const router = renderRoutes(routes, route)
  await screen.findByRole('heading', { level: 1, name: 'Inventario' })
  return router
}

const last = (requests: URLSearchParams[]) => requests[requests.length - 1]
const cell = (row: HTMLElement, index: number) => within(row).getAllByRole('cell')[index]

describe('A4 · Inventario', () => {
  it('shows the three figures of the report', async () => {
    stockApi(() => pageOf([berserk]))
    await renderInventory()

    expect(await screen.findByText('Agotados')).toBeInTheDocument()
    expect(screen.getByText('Con stock bajo')).toBeInTheDocument()
    expect(screen.getByText('5 unidades o menos')).toBeInTheDocument()
    expect(screen.getByText('Unidades en bodega')).toBeInTheDocument()
    expect(screen.getByText('18.420')).toBeInTheDocument()
    expect(screen.getByText('31')).toBeInTheDocument()
  })

  it('shows the rows: link to the Stock tab, status, last movement and units with their pill', async () => {
    stockApi(() => pageOf([berserk, dandadan, chainsaw, frieren], 4))
    await renderInventory()

    const rows = within(await screen.findByRole('table'))
      .getAllByRole('row')
      .slice(1)
    expect(rows).toHaveLength(4)
    const [first, second, third, fourth] = rows

    expect(within(first).getByRole('link', { name: 'Berserk 40' })).toHaveAttribute(
      'href',
      '/admin/products/p-1?tab=stock',
    )
    expect(cell(first, 1)).toHaveTextContent('Publicado')
    expect(cell(first, 2)).toHaveTextContent('hoy')
    expect(within(first).getByText('Agotado')).toBeInTheDocument()
    expect(within(first).getByText('0')).toBeInTheDocument()

    expect(cell(second, 1)).toHaveTextContent('Borrador')
    // No movement yet.
    expect(cell(second, 2)).toHaveTextContent('—')

    expect(cell(third, 2)).toHaveTextContent('ayer')
    expect(within(third).getByText('Stock bajo')).toBeInTheDocument()
    expect(within(third).getByText('2')).toBeInTheDocument()

    expect(cell(fourth, 1)).toHaveTextContent('Retirado')
    expect(cell(fourth, 2)).toHaveTextContent('2 nov.')
    expect(within(fourth).getByText('23')).toBeInTheDocument()
    // Plenty of stock: no pill at all.
    expect(within(fourth).queryByText('Stock bajo')).not.toBeInTheDocument()
    expect(within(fourth).queryByText('Agotado')).not.toBeInTheDocument()
  })

  it('repeats status and last movement under the title on narrow screens, where their columns hide', async () => {
    stockApi(() => pageOf([berserk, dandadan]))
    await renderInventory()
    const [first, second] = within(await screen.findByRole('table'))
      .getAllByRole('row')
      .slice(1)

    const line = within(cell(first, 0)).getByText('Publicado').parentElement as HTMLElement
    expect(line).toHaveClass('sm:hidden')
    expect(within(line).getByText('hoy')).toBeInTheDocument()
    expect(cell(first, 1)).toHaveClass('max-sm:hidden')
    expect(cell(first, 2)).toHaveClass('max-sm:hidden')
    // Nothing moved yet: the second line carries only the status.
    expect(within(cell(second, 0)).queryByText('—')).not.toBeInTheDocument()
    // "Ajustar" no longer floats over the units.
    expect(cell(first, 4)).not.toHaveClass('max-sm:sticky')
  })

  it('announces how many results there are, again when a filter narrows them', async () => {
    stockApi((params) => pageOf([berserk], params.has('lowStock') ? 15 : 62))
    await renderInventory()

    const count = screen.getByRole('status')
    expect(await within(count).findByText('62 productos')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Solo stock bajo' }))
    expect(await within(count).findByText('15 resultados')).toBeInTheDocument()
  })

  it('asks for the first page, 25 rows, with no filter', async () => {
    const requests = stockApi(() => pageOf([berserk]))
    await renderInventory()
    await screen.findByRole('table')
    expect(last(requests).get('size')).toBe('25')
    expect(last(requests).has('lowStock')).toBe(false)
    expect(last(requests).has('status')).toBe(false)
    expect(last(requests).has('page')).toBe(false)
  })

  it('filters by "Solo stock bajo" and keeps it in the URL', async () => {
    const requests = stockApi(() => pageOf([berserk]))
    const router = await renderInventory()
    await screen.findByRole('table')

    await userEvent.click(screen.getByRole('button', { name: 'Solo stock bajo' }))

    expect(router.state.location.search).toBe('?low=1')
    await screen.findByRole('table')
    expect(last(requests).get('lowStock')).toBe('true')
    expect(screen.getByRole('button', { name: 'Solo stock bajo' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('opens already filtered from ?low=1 (the Panel link style)', async () => {
    const requests = stockApi(() => pageOf([berserk]))
    await renderInventory('/admin/inventory?low=1&status=DRAFT')
    await screen.findByRole('table')
    expect(last(requests).get('lowStock')).toBe('true')
    expect(last(requests).get('status')).toBe('DRAFT')
  })

  it('filters by status and goes back to the first page', async () => {
    const requests = stockApi(() => pageOf([berserk], 60))
    const router = await renderInventory('/admin/inventory?page=2')
    await screen.findByRole('table')
    expect(last(requests).get('page')).toBe('1')

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Estado' }), 'Retirados')

    expect(router.state.location.search).toBe('?status=UNPUBLISHED')
    await screen.findByRole('table')
    expect(last(requests).get('status')).toBe('UNPUBLISHED')
    expect(last(requests).has('page')).toBe(false)
  })

  it('pages through the stock, 25 at a time', async () => {
    const requests = stockApi((params) => pageOf([berserk], 60, Number(params.get('page') ?? 0)))
    const router = await renderInventory()

    expect(await screen.findByText('1–25 de 60')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Siguiente' }))

    expect(router.state.location.search).toBe('?page=2')
    expect(await screen.findByText('26–50 de 60')).toBeInTheDocument()
    expect(last(requests).get('page')).toBe('1')
  })

  it('says nothing matches when a filter leaves no rows, and clears it', async () => {
    stockApi(() => pageOf([]))
    const router = await renderInventory('/admin/inventory?low=1')

    expect(await screen.findByText('Ningún producto con estos filtros')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Sin resultados')
    expect(screen.getByText('Quita algún filtro para ver todo el stock.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }))
    expect(router.state.location.search).toBe('')
  })

  it('invites to create the first product when there is no stock at all', async () => {
    stockApi(() => pageOf([]))
    await renderInventory()
    expect(await screen.findByText('Aún no hay productos')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Sin productos')
    expect(
      screen.getByText('Crea el primero. Queda como borrador hasta que lo publiques.'),
    ).toBeInTheDocument()
  })

  it('retries the table when it fails, and the figures still show', async () => {
    let calls = 0
    server.use(
      http.get('/api/v1/admin/stock-levels', () => {
        calls += 1
        return calls === 1 ? problem(500) : HttpResponse.json(pageOf([berserk]))
      }),
      http.get('/api/v1/admin/reports/low-stock-products', () => HttpResponse.json(report)),
    )
    await renderInventory()

    expect(await screen.findByText('18.420')).toBeInTheDocument()
    await userEvent.click(await screen.findByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByRole('link', { name: 'Berserk 40' })).toBeInTheDocument()
  })

  it('keeps the table when only the figures fail', async () => {
    stockApi(
      () => pageOf([berserk]),
      () => problem(500),
    )
    await renderInventory()
    expect(await screen.findByRole('link', { name: 'Berserk 40' })).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: 'Reintentar' })).toBeInTheDocument()
  })
})
