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
}

/** Answers `sales` by its `to` date: the current period ends on the fixed "today", the previous one earlier. */
function salesApi({
  current = totals(1_140_000, 57, 90, 20_000),
  previous = totals(1_000_000, 38, 100, 20_000),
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
        intervals: [],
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
