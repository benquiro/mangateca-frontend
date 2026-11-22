import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import { adminCounters } from '@/test/admin'
import { ADMIN, problem, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

import { formatAuditValue } from './auditValue'

const ORDER_ID = '3b74b152-0000-4000-8000-000000000001'
const actor = { id: 'u-2', email: 'admin@mangateca.cl' }
const entry = {
  actor,
  note: null,
  reason: null,
  previousValue: null,
  refundReference: null,
  occurredAt: '2026-11-20T10:15:00',
}

const stock = {
  ...entry,
  id: 'a-1',
  changeType: 'STOCK_ADJUSTMENT',
  resource: { type: 'PRODUCT', id: 'p-1', label: 'Frieren 13' },
  previousValue: '4',
  newValue: '28',
  reason: 'RESTOCK',
  note: 'Llegó el pedido a Ivrea',
}
const price = {
  ...entry,
  id: 'a-2',
  changeType: 'PRODUCT_PRICE',
  resource: { type: 'PRODUCT', id: 'p-2', label: 'Berserk Deluxe 3' },
  previousValue: '34990 CLP',
  newValue: '32990 CLP',
}
const firstPrice = {
  ...price,
  id: 'a-3',
  resource: { type: 'PRODUCT', id: 'p-3', label: 'Witch Hat Atelier 1' },
  previousValue: null,
  newValue: '12990 CLP',
}
const cancelled = {
  ...entry,
  id: 'a-4',
  changeType: 'ORDER_STATUS',
  resource: { type: 'ORDER', id: ORDER_ID, label: '#3B74B152' },
  previousValue: 'PAID',
  newValue: 'CANCELLED',
  refundReference: 'RF-20931',
  note: 'Sin stock para completar el pedido',
}
const shipment = {
  ...entry,
  id: 'a-5',
  changeType: 'ORDER_SHIPMENT',
  resource: cancelled.resource,
  newValue: 'STARKEN 9 8812 4471',
}
const review = {
  ...entry,
  id: 'a-6',
  changeType: 'REVIEW_STATUS',
  resource: { type: 'REVIEW', id: 'r-1', label: 'Reseña de Chainsaw Man 16' },
  previousValue: 'VISIBLE',
  newValue: 'HIDDEN',
}
const account = {
  ...entry,
  id: 'a-7',
  changeType: 'ACCOUNT_STATUS',
  resource: { type: 'ACCOUNT', id: 'u-12', label: 'Tomás Herrera' },
  previousValue: 'ENABLED',
  newValue: 'BLOCKED',
}
const unlabeled = {
  ...account,
  id: 'a-8',
  resource: { type: 'ACCOUNT', id: 'u-99', label: null },
}
const ALL = [stock, price, firstPrice, cancelled, shipment, review, account]

function pageOf(content: unknown[], totalElements = content.length) {
  return { content, page: { number: 0, size: 50, totalElements, totalPages: 1 } }
}

/** `GET /admin/audit-entries` answers `reply`; the requests are kept to check the query asked. */
function auditApi(reply: (params: URLSearchParams) => unknown = () => pageOf(ALL)) {
  const requests: URLSearchParams[] = []
  server.use(
    http.get('/api/v1/admin/audit-entries', ({ request }) => {
      const params = new URL(request.url).searchParams
      requests.push(params)
      return HttpResponse.json(reply(params) as object)
    }),
    http.get('/api/v1/admin/users', () =>
      HttpResponse.json(
        pageOf([
          { id: 'u-2', displayName: 'Ana Admin', email: 'admin@mangateca.cl', role: 'ADMIN' },
          { id: 'u-3', displayName: 'Ignacio', email: 'imunoz@mangateca.cl', role: 'ADMIN' },
        ]),
      ),
    ),
  )
  return requests
}

async function renderAudit(route = '/admin/audit-log') {
  signedIn(ADMIN)
  adminCounters()
  const router = renderRoutes(routes, route)
  await screen.findByRole('heading', { level: 1, name: 'Auditoría' })
  return router
}

const last = (requests: URLSearchParams[]) => requests[requests.length - 1]
const row = (table: HTMLElement, text: string) =>
  within(table).getAllByText(text)[0].closest('tr') as HTMLElement

describe('A16 · Auditoría', () => {
  it('shows each change with its date, type, target label, before → after and administrator', async () => {
    auditApi()
    await renderAudit()

    const table = await screen.findByRole('region', { name: 'Registro de cambios' })
    await within(table).findAllByText('Frieren 13')
    expect(within(table).getAllByRole('link', { name: 'Frieren 13' })[0]).toHaveAttribute(
      'href',
      '/admin/products/p-1',
    )
    const restock = row(table, 'Frieren 13')
    expect(within(restock).getAllByText('Ajuste de stock')[0]).toBeInTheDocument()
    expect(within(restock).getAllByText('4')[0]).toHaveClass('line-through')
    expect(within(restock).getAllByText('28')[0]).toHaveClass('font-semibold')
    expect(
      within(restock).getAllByText('Reposición · Llegó el pedido a Ivrea')[0],
    ).toBeInTheDocument()
    expect(within(restock).getAllByText('10:15')[0]).toBeInTheDocument()
    expect(within(restock).getAllByText('admin@mangateca.cl')[0]).toBeInTheDocument()
  })

  it('shows prices as money, and "Inicial:" on the first price', async () => {
    auditApi()
    await renderAudit()

    const table = await screen.findByRole('region', { name: 'Registro de cambios' })
    const changed = row(
      (await within(table).findAllByText('Berserk Deluxe 3'), table),
      'Berserk Deluxe 3',
    )
    expect(within(changed).getAllByText('$34.990')[0]).toHaveClass('line-through')
    expect(within(changed).getAllByText('$32.990')[0]).toBeInTheDocument()
    const initial = row(table, 'Witch Hat Atelier 1')
    expect(within(initial).getAllByText('Inicial:')[0]).toBeInTheDocument()
    expect(within(initial).getAllByText('$12.990')[0]).toBeInTheDocument()
  })

  it('links each kind of target and shows the refund of a cancellation under the change', async () => {
    auditApi()
    await renderAudit()

    const table = await screen.findByRole('region', { name: 'Registro de cambios' })
    await within(table).findAllByText('Frieren 13')
    const [orderStatus, orderShipment] = within(table).getAllByRole('link', {
      name: 'Pedido #3B74B152',
    })
    expect(orderStatus).toHaveAttribute('href', `/admin/orders/${ORDER_ID}`)
    expect(orderShipment).toHaveAttribute('href', `/admin/orders/${ORDER_ID}`)
    expect(
      within(table).getAllByRole('link', { name: 'Cuenta de Tomás Herrera' })[0],
    ).toHaveAttribute('href', '/admin/users/u-12')
    // Reviews have no page of their own: the label is text, not a link to the whole list.
    expect(within(table).getAllByText('Reseña de Chainsaw Man 16')[0]).toBeInTheDocument()
    expect(within(table).queryByRole('link', { name: 'Reseña de Chainsaw Man 16' })).toBeNull()
    const cancel = orderStatus.closest('tr') as HTMLElement
    expect(within(cancel).getAllByText('Pagado')[0]).toHaveClass('line-through')
    expect(within(cancel).getAllByText('Cancelado')[0]).toBeInTheDocument()
    expect(
      within(cancel).getAllByText('Reembolso RF-20931 · Sin stock para completar el pedido')[0],
    ).toBeInTheDocument()
    expect(within(table).getAllByText('Starken 9 8812 4471')[0]).toBeInTheDocument()
    expect(within(table).getAllByText('Publicada')[0]).toHaveClass('line-through')
    expect(within(table).getAllByText('Oculta')[0]).toBeInTheDocument()
  })

  it('shows the kind of resource, without a link, when the API has no label (it may be deleted)', async () => {
    auditApi(() => pageOf([unlabeled]))
    await renderAudit()
    expect((await screen.findAllByText('Cuenta'))[0]).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Cuenta' })).toBeNull()
  })

  it('announces how many changes match, after every filter', async () => {
    auditApi((params) => pageOf(params.get('changeType') ? [stock] : ALL))
    await renderAudit()
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('7 cambios'))

    await userEvent.selectOptions(screen.getByLabelText('Tipo de cambio'), 'STOCK_ADJUSTMENT')
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('1 cambio'))
  })

  it('announces "Ningún cambio" when nothing matches', async () => {
    auditApi(() => pageOf([]))
    await renderAudit('/admin/audit-log?changeType=PRODUCT_PRICE')
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Ningún cambio'))
  })

  it('moves the focus to the title when the resource tag or the filters are cleared', async () => {
    auditApi()
    await renderAudit(
      '/admin/audit-log?resourceType=PRODUCT&resourceId=p-1&changeType=PRODUCT_PRICE',
    )
    await screen.findAllByText('Frieren 13')
    const title = screen.getByRole('heading', { level: 1, name: 'Auditoría' })

    await userEvent.click(screen.getByRole('button', { name: 'Quitar filtro Solo un producto' }))
    await waitFor(() => expect(title).toHaveFocus())

    title.blur()
    await userEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }))
    await waitFor(() => expect(title).toHaveFocus())
  })

  it('explains an inverted date range at once, without asking the API or offering "Reintentar"', async () => {
    const requests = auditApi()
    await renderAudit('/admin/audit-log?from=2026-11-20&to=2026-11-01')

    expect(
      await screen.findByText('Revisa las fechas: "Desde" no puede ser posterior a "Hasta".'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument()
    expect(requests.filter((p) => p.get('size') === '50')).toHaveLength(0)
  })

  it('hides the dash between the dates from screen readers', async () => {
    auditApi()
    await renderAudit()
    expect(screen.getByText('–')).toHaveAttribute('aria-hidden', 'true')
  })

  it('is read only and says so', async () => {
    auditApi()
    await renderAudit()
    const table = await screen.findByRole('region', { name: 'Registro de cambios' })
    await within(table).findAllByText('Frieren 13')
    expect(within(screen.getAllByRole('rowgroup')[1]).queryByRole('button')).not.toBeInTheDocument()
    expect(
      screen.getByText('El registro es de solo lectura: nadie puede editarlo ni borrarlo.'),
    ).toBeInTheDocument()
  })

  it('asks 50 per page, newest first as the API orders them', async () => {
    const requests = auditApi()
    await renderAudit()
    await screen.findAllByText('Frieren 13')
    expect(requests[0].get('size')).toBe('50')
    expect(requests[0].has('changeType')).toBe(false)
  })

  it('filters by type of change, administrator and dates, in the URL and in the request', async () => {
    const requests = auditApi()
    const router = await renderAudit()
    await screen.findAllByText('Frieren 13')

    await userEvent.selectOptions(screen.getByLabelText('Tipo de cambio'), 'STOCK_ADJUSTMENT')
    await waitFor(() => expect(last(requests).get('changeType')).toBe('STOCK_ADJUSTMENT'))

    await userEvent.selectOptions(
      await screen.findByRole('combobox', { name: 'Administrador' }),
      'u-3',
    )
    await waitFor(() => expect(last(requests).get('actorId')).toBe('u-3'))

    await userEvent.type(screen.getByLabelText('Desde'), '2026-11-01')
    await userEvent.type(screen.getByLabelText('Hasta'), '2026-11-20')
    await waitFor(() => expect(last(requests).get('to')).not.toBeNull())
    // The whole of the last day counts: `to` is the start of the next one.
    expect(last(requests).get('from')).toBe(new Date('2026-11-01T00:00:00').toISOString())
    expect(last(requests).get('to')).toBe(new Date('2026-11-21T00:00:00').toISOString())
    expect(router.state.location.search).toBe(
      '?changeType=STOCK_ADJUSTMENT&actorId=u-3&from=2026-11-01&to=2026-11-20',
    )
  })

  it('offers the return status among the order changes', async () => {
    auditApi()
    await renderAudit()
    const group = screen.getByRole('group', { name: 'Pedidos' })
    expect(within(group).getByRole('option', { name: 'Estado de la devolución' })).toHaveValue(
      'RETURN_STATUS',
    )
  })

  it("shows one resource's history from the URL, with a tag that removes it", async () => {
    const requests = auditApi()
    const router = await renderAudit('/admin/audit-log?resourceType=PRODUCT&resourceId=p-1')
    await screen.findAllByText('Frieren 13')
    expect(requests[0].get('resourceType')).toBe('PRODUCT')
    expect(requests[0].get('resourceId')).toBe('p-1')

    await userEvent.click(screen.getByRole('button', { name: 'Quitar filtro Solo un producto' }))
    await waitFor(() => expect(router.state.location.search).toBe(''))
    expect(last(requests).has('resourceType')).toBe(false)
  })

  it('filters by type alone', async () => {
    const requests = auditApi()
    await renderAudit('/admin/audit-log?resourceType=PRODUCT')
    await screen.findAllByText('Frieren 13')
    expect(requests[0].get('resourceType')).toBe('PRODUCT')
    expect(requests[0].has('resourceId')).toBe(false)
  })

  it('drops an id that comes without its type: the API would answer 400', async () => {
    const requests = auditApi()
    await renderAudit('/admin/audit-log?resourceId=p-1')
    await screen.findAllByText('Frieren 13')
    expect(requests[0].has('resourceType')).toBe(false)
    expect(requests[0].has('resourceId')).toBe(false)
  })

  it('ignores an unknown type of change and a malformed date instead of asking for them', async () => {
    const requests = auditApi()
    await renderAudit('/admin/audit-log?changeType=NOPE&from=ayer')
    await screen.findAllByText('Frieren 13')
    expect(requests[0].has('changeType')).toBe(false)
    expect(requests[0].has('from')).toBe(false)
  })

  it('clears every filter, and goes back to page one when one changes', async () => {
    const requests = auditApi()
    const router = await renderAudit('/admin/audit-log?changeType=PRODUCT_PRICE&page=2')
    await screen.findAllByText('Frieren 13')
    expect(requests[0].get('page')).toBe('1')

    await userEvent.selectOptions(screen.getByLabelText('Tipo de cambio'), 'ORDER_STATUS')
    await waitFor(() => expect(last(requests).has('page')).toBe(false))

    await userEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }))
    await waitFor(() => expect(router.state.location.search).toBe(''))
  })

  it('shows "Ningún cambio coincide" with "Limpiar filtros"', async () => {
    auditApi(() => pageOf([]))
    await renderAudit('/admin/audit-log?changeType=PRODUCT_PRICE')
    expect(await screen.findByRole('heading', { name: 'Ningún cambio coincide' })).toBeVisible()
    expect(screen.getByText('Prueba con otras fechas o quita algún filtro.')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Limpiar filtros' })).toHaveLength(2)
  })

  it('explains an invalid combination of filters (400 invalid-audit-filter)', async () => {
    auditApi()
    server.use(
      http.get('/api/v1/admin/audit-entries', () =>
        problem(400, { type: 'urn:mangateca:problem:invalid-audit-filter' }),
      ),
    )
    await renderAudit('/admin/audit-log?changeType=PRODUCT_PRICE')
    expect(
      await screen.findByText('Revisa los filtros: la combinación no es válida.'),
    ).toBeInTheDocument()
  })

  it('shows the load error with "Reintentar"', async () => {
    let calls = 0
    auditApi()
    server.use(
      http.get('/api/v1/admin/audit-entries', () => {
        calls += 1
        return calls === 1 ? problem(500) : HttpResponse.json(pageOf([stock]))
      }),
    )
    await renderAudit()
    await userEvent.click(await screen.findByRole('button', { name: 'Reintentar' }))
    expect((await screen.findAllByText('Frieren 13'))[0]).toBeInTheDocument()
  })
})

describe('formatAuditValue', () => {
  it('leaves a value nobody translated as it came', () => {
    expect(formatAuditValue('ORDER_STATUS', 'SOMETHING_NEW')).toBe('SOMETHING_NEW')
    expect(formatAuditValue('PRODUCT_PRICE', '10 USD')).toBe('10 USD')
    expect(formatAuditValue('ORDER_SHIPMENT', 'UNKNOWN 123')).toBe('UNKNOWN 123')
    expect(formatAuditValue('STOCK_ADJUSTMENT', '28')).toBe('28')
  })
})
