import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import { adminCounters } from '@/test/admin'
import { ADMIN, problem, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

const totals = (amount: number, orders: number, units: number, averageTicket: number) => ({
  amount,
  orders,
  units,
  averageTicket,
})

interface SalesStub {
  current?: ReturnType<typeof totals>
  previous?: ReturnType<typeof totals>
  intervals?: { start: string; end: string; orders: number; units: number; amount: number }[]
}

/** Answers `sales` by its `to` date: the current period ends on the fixed "today", the previous one earlier. */
function salesApi({
  current = totals(1_140_000, 57, 90, 20_000),
  previous = totals(1_000_000, 38, 100, 20_000),
  intervals = [],
}: SalesStub = {}) {
  const requests: URLSearchParams[] = []
  server.use(
    http.get('/api/v1/admin/reports/sales', ({ request }) => {
      const params = new URL(request.url).searchParams
      requests.push(params)
      const isCurrent = params.get('to') === '2026-11-16'
      return HttpResponse.json({
        from: params.get('from'),
        to: params.get('to'),
        groupBy: params.get('groupBy'),
        intervals: isCurrent ? intervals : [],
        totals: isCurrent ? current : previous,
      })
    }),
  )
  return requests
}

async function renderDashboard() {
  signedIn(ADMIN)
  adminCounters()
  renderRoutes(routes, '/admin')
  await screen.findByRole('heading', { level: 1, name: 'Panel' })
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 10, 16, 10) })
})
afterEach(() => vi.useRealTimers())

describe('Panel figures', () => {
  it('shows today, the period control on 30 days and the four figures with their change', async () => {
    salesApi()
    await renderDashboard()

    expect(screen.getByText('Hoy es lunes 16 de noviembre')).toBeVisible()
    expect(screen.getByRole('button', { name: '30 días' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: '7 días' })).toHaveAttribute('aria-pressed', 'false')

    expect(await screen.findByText('$1.140.000')).toBeVisible()
    const figures = within(screen.getByRole('region', { name: 'Cifras del periodo' }))
    expect(figures.getByText('Ventas')).toBeVisible()
    expect(figures.getByText('Pedidos pagados')).toBeVisible()
    expect(figures.getByText('57')).toBeVisible()
    expect(figures.getByText('Ticket promedio')).toBeVisible()
    expect(figures.getByText('$20.000')).toBeVisible()
    expect(figures.getByText('Unidades vendidas')).toBeVisible()
    expect(figures.getByText('90')).toBeVisible()

    expect(figures.getByText('14 %')).toBeVisible() // Ventas: up
    expect(figures.getByText('50 %')).toBeVisible() // Pedidos: up
    expect(figures.getByText('0 %')).toBeVisible() // Ticket: same
    expect(figures.getByText('10 %')).toBeVisible() // Unidades: down
    expect(screen.getAllByText(/vs\. 30 días anteriores/)).toHaveLength(4)
  })

  it('asks for the period and for the one before it, by day', async () => {
    const requests = salesApi()
    await renderDashboard()
    await screen.findByText('$1.140.000')

    expect(requests.map((p) => Object.fromEntries(p))).toEqual(
      expect.arrayContaining([
        { from: '2026-10-18', to: '2026-11-16', groupBy: 'DAY' },
        { from: '2026-09-18', to: '2026-10-17', groupBy: 'DAY' },
      ]),
    )
  })

  it('changes the figures when another period is chosen', async () => {
    const requests = salesApi()
    await renderDashboard()
    await screen.findByText('$1.140.000')

    await userEvent.click(screen.getByRole('button', { name: '7 días' }))

    expect(screen.getByRole('button', { name: '7 días' })).toHaveAttribute('aria-pressed', 'true')
    await waitFor(() => expect(screen.getAllByText(/vs\. 7 días anteriores/)).toHaveLength(4))
    expect(requests.map((p) => Object.fromEntries(p))).toEqual(
      expect.arrayContaining([{ from: '2026-11-10', to: '2026-11-16', groupBy: 'DAY' }]),
    )
  })

  it('groups the twelve months by month', async () => {
    const requests = salesApi()
    await renderDashboard()

    await userEvent.click(screen.getByRole('button', { name: '12 meses' }))

    await waitFor(() =>
      expect(requests.map((p) => Object.fromEntries(p))).toEqual(
        expect.arrayContaining([{ from: '2025-12-01', to: '2026-11-16', groupBy: 'MONTH' }]),
      ),
    )
  })

  it('shows no change when the previous period had no sales', async () => {
    salesApi({ previous: totals(0, 0, 0, 0) })
    await renderDashboard()

    expect(await screen.findByText('$1.140.000')).toBeVisible()
    expect(screen.queryByText(/vs\./)).not.toBeInTheDocument()
  })

  it('marks the figures as loading until they arrive', async () => {
    salesApi()
    await renderDashboard()

    expect(screen.getByRole('region', { name: 'Cifras del periodo' })).toHaveAttribute(
      'aria-busy',
      'true',
    )
    await screen.findByText('$1.140.000')
    expect(screen.getByRole('region', { name: 'Cifras del periodo' })).not.toHaveAttribute(
      'aria-busy',
    )
  })

  it('shows the invalid-period error from the API and lets the user retry', async () => {
    server.use(
      http.get('/api/v1/admin/reports/sales', () =>
        problem(400, { type: 'urn:mangateca:problem:invalid-report-period', status: 400 }),
      ),
    )
    await renderDashboard()

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Revisa las fechas: "Desde" no puede ser posterior a "Hasta".')
    expect(within(alert).getByRole('button', { name: 'Reintentar' })).toBeVisible()
  })
})

const day = (date: string, orders: number, units: number, amount: number) => ({
  start: date,
  end: date,
  orders,
  units,
  amount,
})

describe('Panel sales chart', () => {
  const intervals = [
    day('2026-11-14', 2, 3, 100_000),
    day('2026-11-15', 4, 6, 300_000),
    day('2026-11-16', 0, 0, 0),
  ]

  it('names what it measures and offers the data as an image description', async () => {
    salesApi({ intervals })
    await renderDashboard()

    expect(await screen.findByRole('heading', { level: 2, name: 'Ventas por día' })).toBeVisible()
    expect(screen.getByText('Últimos 30 días, en pesos con IVA')).toBeVisible()
    expect(
      screen.getByRole('img', {
        name: 'Ventas por día, últimos 30 días. Total $1.140.000. Detalle en la tabla.',
      }),
    ).toBeVisible()
  })

  it('draws one column per interval with the axis in abbreviated pesos', async () => {
    salesApi({ intervals })
    await renderDashboard()

    const columns = await screen.findAllByTestId('sales-column')
    expect(columns).toHaveLength(3)
    const chart = screen.getByRole('img')
    for (const tick of ['$0', '$75 mil', '$150 mil', '$225 mil', '$300 mil']) {
      expect(within(chart).getByText(tick)).toBeInTheDocument()
    }
    expect(within(columns[1]).getByTestId('sales-bar')).toHaveStyle({ height: '100%' })
    expect(parseFloat(within(columns[0]).getByTestId('sales-bar').style.height)).toBeCloseTo(33.33, 1)
  })

  it('shows the day, the sales and the orders and units of a column while hovering it', async () => {
    salesApi({ intervals })
    await renderDashboard()
    const columns = await screen.findAllByTestId('sales-column')

    await userEvent.hover(columns[1])

    expect(screen.getByText(/domingo,? 15 de noviembre/)).toBeVisible()
    expect(screen.getByText('$300.000')).toBeVisible()
    expect(screen.getByText('4 pedidos · 6 unidades')).toBeVisible()

    await userEvent.unhover(columns[1])

    expect(screen.queryByText('4 pedidos · 6 unidades')).not.toBeInTheDocument()
  })

  it('groups by month when the twelve months are chosen', async () => {
    salesApi({
      intervals: [
        { start: '2026-10-01', end: '2026-10-31', orders: 10, units: 12, amount: 500_000 },
        { start: '2026-11-01', end: '2026-11-16', orders: 5, units: 7, amount: 640_000 },
      ],
    })
    await renderDashboard()

    await userEvent.click(screen.getByRole('button', { name: '12 meses' }))

    expect(await screen.findByRole('heading', { level: 2, name: 'Ventas por mes' })).toBeVisible()
    expect(screen.getByText('Últimos 12 meses, en pesos con IVA')).toBeVisible()
    const chart = screen.getByRole('img')
    expect(within(chart).getByText('oct')).toBeInTheDocument()
    expect(within(chart).getByText('nov')).toBeInTheDocument()
  })

  it('swaps the chart for a table, newest first, and back', async () => {
    salesApi({ intervals })
    await renderDashboard()
    await screen.findAllByTestId('sales-column')

    const toggle = screen.getByRole('button', { name: 'Ver como tabla' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(toggle)

    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    const table = screen.getByRole('table', { name: 'Ventas por día' })
    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((th) => th.textContent),
    ).toEqual(['Día', 'Pedidos', 'Unidades', 'Ventas'])
    const rows = within(table).getAllByRole('row').slice(1)
    expect(rows).toHaveLength(3)
    expect(rows[0]).toHaveTextContent(/lunes,? 16 de noviembre/)
    expect(rows[1]).toHaveTextContent(/domingo,? 15 de noviembre.*4.*6.*\$300\.000/)
    expect(screen.getByRole('button', { name: 'Ver gráfico' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )

    await userEvent.click(screen.getByRole('button', { name: 'Ver gráfico' }))

    expect(screen.getByRole('img')).toBeVisible()
  })

  it('says so when the period had no sales instead of drawing empty columns', async () => {
    salesApi({
      current: totals(0, 0, 0, 0),
      intervals: [day('2026-11-16', 0, 0, 0)],
    })
    await renderDashboard()

    expect(await screen.findByText('Sin ventas en este periodo.')).toBeVisible()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })
})
