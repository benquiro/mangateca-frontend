import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import { adminCounters } from '@/test/admin'
import { ADMIN, problem, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

const row = {
  productId: 'p-1',
  title: 'Berserk 40',
  quantity: 4,
  lowStock: true,
  status: 'PUBLISHED',
  version: 7,
  lastMovementAt: null,
}

const code = (type: string) => ({ type: `urn:mangateca:problem:${type}` })

interface State {
  quantity: number
  version: number
  posts: Record<string, unknown>[]
  stockGets: number
  listGets: number
  reportGets: number
  stockFails: boolean
}

/** The inventory with one product; a successful adjustment moves the quantity and the version, as the API does. */
function inventoryApi(initial: Partial<State> = {}) {
  const state: State = {
    quantity: 4,
    version: 7,
    posts: [],
    stockGets: 0,
    listGets: 0,
    reportGets: 0,
    stockFails: false,
    ...initial,
  }
  server.use(
    http.get('/api/v1/admin/stock-levels', () => {
      state.listGets += 1
      return HttpResponse.json({
        content: [{ ...row, quantity: state.quantity, version: state.version }],
        page: { number: 0, size: 25, totalElements: 1, totalPages: 1 },
      })
    }),
    http.get('/api/v1/admin/reports/low-stock-products', () => {
      state.reportGets += 1
      return HttpResponse.json({
        threshold: 5,
        lowStockCount: 1,
        outOfStockCount: 0,
        totalUnits: state.quantity,
        products: [],
      })
    }),
    http.get('/api/v1/admin/products/p-1/stock', () => {
      state.stockGets += 1
      if (state.stockFails) return problem(500)
      return HttpResponse.json({
        productId: 'p-1',
        quantity: state.quantity,
        lowStock: state.quantity <= 5,
        updatedAt: '2026-11-16T12:30:00Z',
        version: state.version,
      })
    }),
    http.post('/api/v1/admin/products/p-1/stock-movements', async ({ request }) => {
      const body = (await request.json()) as { delta: number }
      state.posts.push(body)
      state.quantity += body.delta
      state.version += 1
      return HttpResponse.json({ id: 'm-1' }, { status: 201 })
    }),
  )
  return state
}

async function openDialog() {
  signedIn(ADMIN)
  adminCounters()
  const user = userEvent.setup()
  renderRoutes(routes, '/admin/inventory')
  await user.click(await screen.findByRole('button', { name: 'Ajustar Berserk 40' }))
  return user
}

const dialog = () => screen.findByRole('dialog', { name: 'Berserk 40' })
const units = () => screen.getByRole('spinbutton', { name: 'Unidades' })
const apply = () => screen.getByRole('button', { name: 'Aplicar ajuste' })

describe('A4 · Ajustar desde el inventario', () => {
  it('opens a dialog with the current stock and the adjust form, and "Cancelar" closes it', async () => {
    inventoryApi()
    const user = await openDialog()

    const box = await dialog()
    expect(await within(box).findByText('4 unidades ahora')).toBeInTheDocument()
    expect(within(box).getByRole('radio', { name: /Reposición/ })).toBeChecked()
    expect(within(box).getByRole('radio', { name: /Corrección/ })).toBeInTheDocument()
    expect(within(box).getByRole('radio', { name: /Pérdida/ })).toBeInTheDocument()
    expect(units()).toBeInTheDocument()
    // The dialog title replaces the form's own heading.
    expect(within(box).queryByRole('heading', { name: 'Ajustar stock' })).not.toBeInTheDocument()

    await user.click(within(box).getByRole('button', { name: 'Cancelar' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('sends the version read, closes, says so and refreshes the table and the figures', async () => {
    const state = inventoryApi()
    const user = await openDialog()
    await dialog()
    await screen.findByText('4 unidades ahora')
    const listBefore = state.listGets
    const reportBefore = state.reportGets

    await user.type(units(), '12')
    await user.click(apply())

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(state.posts).toEqual([{ delta: 12, reason: 'RESTOCK', version: 7 }])
    expect(await screen.findByText('Stock actualizado: 16 unidades')).toBeInTheDocument()
    await waitFor(() => expect(state.listGets).toBeGreaterThan(listBefore))
    expect(state.reportGets).toBeGreaterThan(reportBefore)
    expect(await screen.findByText('16', { selector: 'td span' })).toBeInTheDocument()
  })

  it('puts insufficient-stock under the units and keeps the dialog open', async () => {
    inventoryApi()
    server.use(
      http.post('/api/v1/admin/products/p-1/stock-movements', () =>
        problem(409, code('insufficient-stock')),
      ),
    )
    const user = await openDialog()
    await dialog()
    await screen.findByText('4 unidades ahora')
    await user.click(screen.getByRole('radio', { name: /Pérdida/ }))
    await user.type(units(), '2')
    await user.click(apply())

    await waitFor(() =>
      expect(units()).toHaveAccessibleDescription('Con este ajuste el stock quedaría bajo cero.'),
    )
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('on stale-stock-version asks to reload and shows the new quantity after "Recargar"', async () => {
    const state = inventoryApi()
    server.use(
      http.post('/api/v1/admin/products/p-1/stock-movements', () =>
        problem(409, code('stale-stock-version')),
      ),
    )
    const user = await openDialog()
    await dialog()
    await screen.findByText('4 unidades ahora')
    await user.type(units(), '5')
    await user.click(apply())

    const notice = await screen.findByRole('alert')
    expect(notice).toHaveTextContent(
      'El stock cambió mientras hacías el ajuste. Recarga para ver la cantidad actual.',
    )
    state.quantity = 9
    state.version = 8
    await user.click(within(notice).getByRole('button', { name: 'Recargar' }))
    expect(await screen.findByText('9 unidades ahora')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(units()).toHaveValue(5)
  })

  it('shows a retry when the stock cannot be loaded', async () => {
    const state = inventoryApi({ stockFails: true })
    const user = await openDialog()
    const box = await dialog()

    expect(await within(box).findByRole('alert')).toBeInTheDocument()
    state.stockFails = false
    await user.click(within(box).getByRole('button', { name: 'Reintentar' }))
    expect(await within(box).findByText('4 unidades ahora')).toBeInTheDocument()
  })
})
