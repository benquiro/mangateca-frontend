import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import { adminCounters } from '@/test/admin'
import { ADMIN, problem, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

const ID = 'f0c18b78-1111-4111-8111-111111111111'
const ADMIN_EMAIL = 'admin@mangateca.cl'
const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString()

const berserk = {
  id: 'l-1',
  productId: 'p-1',
  title: 'Berserk 40',
  quantity: 2,
  unitPrice: 9990,
  subtotal: 19980,
  coverUrl: 'https://img.example/berserk.jpg',
}
const dandadan = {
  id: 'l-2',
  productId: 'p-2',
  title: 'Dandadan 13',
  quantity: 1,
  unitPrice: 10020,
  subtotal: 10020,
  coverUrl: null,
}

const created = { status: 'PENDING_PAYMENT', changedAt: '2026-11-15T22:18:00', adminEmail: null }
const paid = { status: 'PAID', changedAt: '2026-11-15T22:21:00', adminEmail: null }

const approved = {
  result: 'APPROVED',
  amount: 33800,
  attemptedAt: '2026-11-15T22:21:00',
  gatewayReference: '8F3K-22A1',
}
const declined = {
  result: 'DECLINED',
  amount: 33800,
  attemptedAt: '2026-11-15T22:19:00',
  gatewayReference: 'D-0001',
}

const order = {
  id: ID,
  createdAt: '2026-11-15T22:18:00',
  status: 'PAID',
  cancellationReason: null,
  customerId: 'u-9',
  customerName: 'Camila Rojas',
  customerEmail: 'camila@ejemplo.cl',
  customerOrderCount: 4,
  lines: [berserk, dandadan],
  productsSubtotal: 30000,
  shippingCost: 3800,
  total: 33800,
  totalQuantity: 3,
  paymentDeadline: '2026-11-15T22:48:00',
  shippingAddress: {
    recipient: 'Camila Rojas',
    street: 'Av. Providencia 1234',
    additionalInfo: 'Depto 41',
    commune: 'Providencia',
    region: 'RM',
    phone: '+56912345678',
  },
  paymentAttempts: [declined, approved],
  statusHistory: [created, paid],
  shipment: null,
  shipmentCorrections: [],
  refund: null,
}

const shipped = {
  status: 'SHIPPED',
  changedAt: '2026-11-16T09:00:00',
  adminEmail: ADMIN_EMAIL,
  note: null,
}
const shipment = {
  carrier: 'STARKEN',
  carrierName: 'Starken',
  trackingNumber: '77390281',
  trackingUrl: 'https://www.starken.cl/seguimiento?codigo=77390281',
  shippedAt: '2026-11-16T09:00:00',
}

async function renderOrder(data: object, route = `/admin/orders/${ID}`) {
  server.use(http.get('/api/v1/admin/orders/:id', () => HttpResponse.json(data)))
  signedIn(ADMIN)
  adminCounters()
  const router = renderRoutes(routes, route)
  await screen.findByRole('heading', { level: 1, name: /^Pedido #/ })
  return router
}

const timeline = () =>
  within(screen.getByRole('list', { name: 'Historial' })).getAllByRole('listitem')
const card = (name: string) => screen.getByRole('region', { name })

describe('A6 · Detalle de pedido', () => {
  it('shows the header: reference, status, date, units and total, with the way back', async () => {
    await renderOrder(order)

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Pedido #F0C18B78')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Pagado')
    expect(
      screen.getByText('Hecho el 15 nov. 2026, 22:18 · 3 unidades · $33.800'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Pedidos' })).toHaveAttribute('href', '/admin/orders')
  })

  it('lists the lines with cover, a link to the product, quantity × price and subtotal', async () => {
    await renderOrder(order)

    const lines = within(card('Productos')).getAllByRole('listitem')
    expect(lines).toHaveLength(2)
    expect(within(lines[0]).getByRole('link', { name: 'Berserk 40' })).toHaveAttribute(
      'href',
      '/admin/products/p-1',
    )
    expect(lines[0].querySelector('img')).toHaveAttribute('src', 'https://img.example/berserk.jpg')
    expect(lines[0]).toHaveTextContent('2 × $9.990')
    expect(lines[0]).toHaveTextContent('$19.980')
    expect(lines[1]).toHaveTextContent('1 × $10.020')
    expect(card('Productos')).toHaveTextContent(/Productos\s*\$30\.000/)
    expect(card('Productos')).toHaveTextContent(/Envío\s*\$3\.800/)
    expect(card('Productos')).toHaveTextContent(/Total\s*\$33\.800/)
  })

  it('shows the customer with the number of orders and a way to see them', async () => {
    await renderOrder(order)

    const customer = card('Cliente')
    expect(customer).toHaveTextContent('Camila Rojas')
    expect(customer).toHaveTextContent('camila@ejemplo.cl')
    expect(within(customer).queryByRole('link', { name: 'camila@ejemplo.cl' })).toBeNull()
    expect(within(customer).getByRole('link', { name: 'Ver sus pedidos (4)' })).toHaveAttribute(
      'href',
      '/admin/orders?customer=camila%40ejemplo.cl',
    )
  })

  it('shows the shipping address', async () => {
    await renderOrder(order)

    const address = card('Dirección de envío')
    expect(address).toHaveTextContent('Camila Rojas')
    expect(address).toHaveTextContent('Av. Providencia 1234')
    expect(address).toHaveTextContent('Depto 41')
    expect(address).toHaveTextContent('Providencia, Metropolitana de Santiago')
    expect(address).toHaveTextContent('+56912345678')
  })

  it('shows every payment attempt, and the refund of a cancelled paid order', async () => {
    await renderOrder({
      ...order,
      status: 'CANCELLED',
      cancellationReason: 'ADMIN',
      refund: {
        amount: 33800,
        gatewayReference: 'R-55K1',
        reason: 'ADMIN_CANCELLATION',
        refundedAt: '2026-11-17T10:00:00',
      },
    })

    const payment = card('Pago')
    expect(payment).toHaveTextContent('Rechazado')
    expect(payment).toHaveTextContent('Aprobado')
    expect(payment).toHaveTextContent('$33.800')
    expect(payment).toHaveTextContent('Reembolsado')
    expect(payment).toHaveTextContent('17 nov. 2026')
  })

  it('shows the shipment only once there is one: carrier, tracking link and date', async () => {
    await renderOrder(order)
    expect(screen.queryByRole('region', { name: 'Envío' })).not.toBeInTheDocument()
  })

  it('shows the carrier, the tracking number and a link that opens in another tab', async () => {
    await renderOrder({
      ...order,
      status: 'SHIPPED',
      shipment,
      statusHistory: [created, paid, shipped],
    })

    const delivery = card('Envío')
    expect(delivery).toHaveTextContent('Starken')
    expect(delivery).toHaveTextContent('77390281')
    expect(delivery).toHaveTextContent('16 nov. 2026')
    const link = within(delivery).getByRole('link', { name: /77390281/ })
    expect(link).toHaveAttribute('href', shipment.trackingUrl)
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'))
  })

  describe('notices', () => {
    it('warns when a paid order has waited more than a day to be shipped', async () => {
      await renderOrder({
        ...order,
        statusHistory: [created, { ...paid, changedAt: hoursAgo(60) }],
      })
      expect(screen.getByText('Pagado hace 2 días y aún sin enviar.')).toBeInTheDocument()
    })

    it('says nothing about a paid order that is on time', async () => {
      await renderOrder({
        ...order,
        statusHistory: [created, { ...paid, changedAt: hoursAgo(5) }],
      })
      expect(screen.queryByText(/aún sin enviar/)).not.toBeInTheDocument()
    })

    it('tells when an unpaid order cancels itself, from its payment deadline', async () => {
      await renderOrder({
        ...order,
        status: 'PENDING_PAYMENT',
        paymentAttempts: [],
        statusHistory: [created],
        paymentDeadline: '2026-11-15T22:48:00',
      })
      expect(
        screen.getByText(
          'Esperando el pago del cliente. Si no paga antes del 15 nov. 2026, 22:48, se cancela solo y el stock vuelve.',
        ),
      ).toBeInTheDocument()
    })
  })

  describe('Historial', () => {
    it('lists the events oldest first, with the payment reference and who did each one', async () => {
      await renderOrder({
        ...order,
        status: 'SHIPPED',
        shipment: { ...shipment, carrier: 'STARKEN' },
        statusHistory: [created, paid, shipped],
      })

      const items = timeline()
      expect(items).toHaveLength(3)
      expect(items[0]).toHaveTextContent('Pedido creado')
      expect(items[0]).toHaveTextContent('15 nov. 2026, 22:18')
      expect(items[0]).toHaveTextContent('Por el cliente')
      expect(items[1]).toHaveTextContent('Pago aprobado')
      expect(items[1]).toHaveTextContent('ref. 8F3K-22A1')
      expect(items[2]).toHaveTextContent('Enviado')
      expect(items[2]).toHaveTextContent(`Starken · 77390281 · por ${ADMIN_EMAIL}`)
    })

    it('shows a correction with the old data, and the shipment as it was when it left', async () => {
      await renderOrder({
        ...order,
        status: 'SHIPPED',
        shipment,
        statusHistory: [created, paid, shipped],
        shipmentCorrections: [
          {
            adminEmail: ADMIN_EMAIL,
            correctedAt: '2026-11-16T11:00:00',
            previousCarrier: 'CHILEXPRESS',
            previousTrackingNumber: '99812273',
            carrier: 'STARKEN',
            trackingNumber: '77390281',
          },
        ],
      })

      const items = timeline()
      expect(items).toHaveLength(4)
      expect(items[2]).toHaveTextContent('Enviado')
      expect(items[2]).toHaveTextContent(`Chilexpress · 99812273 · por ${ADMIN_EMAIL}`)
      expect(items[3]).toHaveTextContent('Envío corregido')
      expect(items[3]).toHaveTextContent(`Antes: Chilexpress · 99812273 · por ${ADMIN_EMAIL}`)
    })

    it('shows who marked the order as delivered', async () => {
      await renderOrder({
        ...order,
        status: 'DELIVERED',
        shipment,
        statusHistory: [
          created,
          paid,
          shipped,
          { status: 'DELIVERED', changedAt: '2026-11-18T12:00:00', adminEmail: ADMIN_EMAIL },
        ],
      })
      expect(timeline()[3]).toHaveTextContent(`Entregado`)
      expect(timeline()[3]).toHaveTextContent(`Por ${ADMIN_EMAIL}`)
    })

    it('shows an admin cancellation with its note, then the refund', async () => {
      await renderOrder({
        ...order,
        status: 'CANCELLED',
        cancellationReason: 'ADMIN',
        statusHistory: [
          created,
          paid,
          {
            status: 'CANCELLED',
            cancellationReason: 'ADMIN',
            changedAt: '2026-11-17T10:00:00',
            adminEmail: ADMIN_EMAIL,
            note: 'Cliente pidió anular por WhatsApp',
          },
        ],
        refund: {
          amount: 33800,
          gatewayReference: 'R-55K1',
          reason: 'ADMIN_CANCELLATION',
          refundedAt: '2026-11-17T10:00:05',
        },
      })

      const items = timeline()
      expect(items).toHaveLength(4)
      expect(items[2]).toHaveTextContent('Cancelado')
      expect(items[2]).toHaveTextContent(`Por ${ADMIN_EMAIL} · "Cliente pidió anular por WhatsApp"`)
      expect(items[3]).toHaveTextContent('Reembolso emitido')
      expect(items[3]).toHaveTextContent('$33.800 · ref. R-55K1')
    })

    it('says who cancelled when it was the customer or the payment deadline', async () => {
      await renderOrder({
        ...order,
        status: 'CANCELLED',
        cancellationReason: 'CUSTOMER',
        paymentAttempts: [],
        statusHistory: [
          created,
          {
            status: 'CANCELLED',
            cancellationReason: 'CUSTOMER',
            changedAt: '2026-11-15T23:00:00',
            adminEmail: null,
          },
        ],
      })
      expect(timeline()[1]).toHaveTextContent('Por el cliente')
    })

    it('says the payment deadline passed when the order expired', async () => {
      await renderOrder({
        ...order,
        status: 'CANCELLED',
        cancellationReason: 'EXPIRED',
        paymentAttempts: [],
        statusHistory: [
          created,
          {
            status: 'CANCELLED',
            cancellationReason: 'EXPIRED',
            changedAt: '2026-11-15T22:48:00',
            adminEmail: null,
          },
        ],
      })
      expect(timeline()[1]).toHaveTextContent('Venció el plazo de pago')
    })
  })

  it('shows the not-found page for an order that does not exist', async () => {
    server.use(
      http.get('/api/v1/admin/orders/:id', () => problem(404, { type: 'order-not-found' })),
    )
    signedIn(ADMIN)
    adminCounters()
    renderRoutes(routes, '/admin/orders/nope')

    expect(await screen.findByText('No encontramos esta página')).toBeInTheDocument()
  })

  it('shows the load error with "Reintentar"', async () => {
    let calls = 0
    server.use(
      http.get('/api/v1/admin/orders/:id', () => {
        calls += 1
        return calls === 1 ? problem(500) : HttpResponse.json(order)
      }),
    )
    signedIn(ADMIN)
    adminCounters()
    renderRoutes(routes, `/admin/orders/${ID}`)

    await userEvent.click(await screen.findByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByRole('heading', { level: 1, name: /^Pedido #/ })).toBeInTheDocument()
  })
})
