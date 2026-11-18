import type {
  OrderDetailResponse,
  OrderSummaryResponse,
  ReturnRequestResponse,
} from '@/shared/api/generated/model'

export const ORDER_ID = '3b74b152-4000-4000-8000-000000000001'

const DAY = 24 * 60 * 60 * 1000
export const daysAgo = (days: number) => new Date(Date.now() - days * DAY).toISOString()

export const summary = (overrides: Partial<OrderSummaryResponse> = {}): OrderSummaryResponse => ({
  id: ORDER_ID,
  createdAt: daysAgo(3),
  status: 'PAID',
  productsSubtotal: 26_970,
  shippingCost: 3990,
  total: 30_960,
  totalQuantity: 3,
  ...overrides,
})

/** The real page shape: `page` is an object, counted from 0. */
export function ordersPage(
  content: OrderSummaryResponse[],
  { page = 0, size = 20, total = content.length } = {},
) {
  return {
    content,
    page: { number: page, size, totalElements: total, totalPages: Math.ceil(total / size) },
  }
}

export const LINES = [
  {
    id: 'l-1',
    productId: 'p-1',
    title: 'Frieren, Vol. 11',
    quantity: 1,
    unitPrice: 8990,
    subtotal: 8990,
    coverUrl: null,
  },
  {
    id: 'l-2',
    productId: 'p-2',
    title: 'Chainsaw Man, Vol. 15',
    quantity: 2,
    unitPrice: 8990,
    subtotal: 17_980,
    coverUrl: null,
  },
]

type Status = NonNullable<OrderDetailResponse['status']>

/** An order in `status`, with the history that leads to it. Dates are days before now. */
export function detail(
  status: Status,
  overrides: Partial<OrderDetailResponse> = {},
  { paid = 5, shipped = 4, delivered = 3, cancelled = 1 } = {},
): OrderDetailResponse {
  const history: NonNullable<OrderDetailResponse['statusHistory']> = [
    { status: 'PENDING_PAYMENT', changedAt: daysAgo(6) },
  ]
  if (['PAID', 'SHIPPED', 'DELIVERED'].includes(status)) {
    history.push({ status: 'PAID', changedAt: daysAgo(paid) })
  }
  if (['SHIPPED', 'DELIVERED'].includes(status)) {
    history.push({ status: 'SHIPPED', changedAt: daysAgo(shipped) })
  }
  if (status === 'DELIVERED') history.push({ status: 'DELIVERED', changedAt: daysAgo(delivered) })
  if (status === 'CANCELLED') history.push({ status: 'CANCELLED', changedAt: daysAgo(cancelled) })
  return {
    id: ORDER_ID,
    status,
    createdAt: daysAgo(6),
    paymentDeadline:
      status === 'PENDING_PAYMENT' ? new Date(Date.now() + 23 * 60_000).toISOString() : undefined,
    lines: LINES,
    paymentAttempts: [],
    shippingAddress: {
      recipient: 'Camila Rojas',
      street: 'Av. Providencia 1234',
      additionalInfo: 'Depto. 502',
      commune: 'Providencia',
      region: 'RM',
      phone: '+56 9 8765 4321',
    },
    shipment:
      status === 'SHIPPED' || status === 'DELIVERED'
        ? {
            carrier: 'STARKEN',
            carrierName: 'Starken',
            trackingNumber: 'ST-123456',
            trackingUrl: 'https://starken.example/seguimiento/ST-123456',
            shippedAt: daysAgo(shipped),
          }
        : undefined,
    productsSubtotal: 26_970,
    shippingCost: 3990,
    total: 30_960,
    totalQuantity: 3,
    statusHistory: history,
    returnRequests: [],
    ...overrides,
  }
}

export function returnRequest(
  overrides: Partial<ReturnRequestResponse> = {},
): ReturnRequestResponse {
  return {
    id: 'r-1',
    orderId: ORDER_ID,
    status: 'PENDING',
    reason: 'DAMAGED',
    createdAt: new Date().toISOString(),
    lines: [
      {
        orderLineId: 'l-1',
        productId: 'p-1',
        title: 'Frieren, Vol. 11',
        quantity: 1,
        unitPrice: 8990,
      },
    ],
    ...overrides,
  }
}
