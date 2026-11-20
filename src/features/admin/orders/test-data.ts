export const ID = 'f0c18b78-1111-4111-8111-111111111111'
export const ADMIN_EMAIL = 'admin@mangateca.cl'
export const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString()

export const berserk = {
  id: 'l-1',
  productId: 'p-1',
  title: 'Berserk 40',
  quantity: 2,
  unitPrice: 9990,
  subtotal: 19980,
  coverUrl: 'https://img.example/berserk.jpg',
}
export const dandadan = {
  id: 'l-2',
  productId: 'p-2',
  title: 'Dandadan 13',
  quantity: 1,
  unitPrice: 10020,
  subtotal: 10020,
  coverUrl: null,
}

export const created = {
  status: 'PENDING_PAYMENT',
  changedAt: '2026-11-15T22:18:00',
  adminEmail: null,
}
export const paid = { status: 'PAID', changedAt: '2026-11-15T22:21:00', adminEmail: null }

export const approved = {
  result: 'APPROVED',
  amount: 33800,
  attemptedAt: '2026-11-15T22:21:00',
  gatewayReference: '8F3K-22A1',
}
export const declined = {
  result: 'DECLINED',
  amount: 33800,
  attemptedAt: '2026-11-15T22:19:00',
  gatewayReference: 'D-0001',
}

export const order = {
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

export const shipped = {
  status: 'SHIPPED',
  changedAt: '2026-11-16T09:00:00',
  adminEmail: ADMIN_EMAIL,
  note: null,
}
export const shipment = {
  carrier: 'STARKEN',
  carrierName: 'Starken',
  trackingNumber: '77390281',
  trackingUrl: 'https://www.starken.cl/seguimiento?codigo=77390281',
  shippedAt: '2026-11-16T09:00:00',
}
