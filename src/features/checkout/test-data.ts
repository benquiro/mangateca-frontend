import type {
  AddressResponse,
  CartItemResponse,
  CartResponse,
  OrderDetailResponse,
} from '@/shared/api/generated/model'

export const ORDER_ID = '3b74b152-4000-4000-8000-000000000001'

export const line = (overrides: Partial<CartItemResponse> = {}): CartItemResponse => ({
  productId: 'p-1',
  title: 'Frieren, Vol. 11',
  quantity: 1,
  unitPrice: 8990,
  subtotal: 8990,
  status: 'AVAILABLE',
  ...overrides,
})

export function cartOf(items: CartItemResponse[]): CartResponse {
  const subtotal = items.reduce((sum, item) => sum + (item.subtotal ?? 0), 0)
  const shippingCost = subtotal === 0 || subtotal >= 50_000 ? 0 : 3990
  return {
    items,
    productsSubtotal: subtotal,
    missingForFreeShipping: Math.max(0, 50_000 - subtotal),
    shippingCost,
    total: subtotal + shippingCost,
    totalQuantity: items.reduce((sum, item) => sum + (item.quantity ?? 0), 0),
  }
}

export const address = (overrides: Partial<AddressResponse> = {}): AddressResponse => ({
  id: 'a-1',
  recipient: 'Camila Rojas',
  street: 'Av. Providencia 1234',
  complement: 'Depto. 502',
  postalCode: null,
  commune: 'Providencia',
  region: 'RM',
  phone: '+56 9 8765 4321',
  isDefault: true,
  createdAt: '2026-11-01T10:00:00Z',
  updatedAt: '2026-11-01T10:00:00Z',
  ...overrides,
})

export const page = <T>(content: T[]) => ({
  content,
  page: 0,
  size: 20,
  totalElements: content.length,
  totalPages: 1,
})

/** An order waiting for payment, with a deadline `minutes` from now. */
export function order(
  overrides: Partial<OrderDetailResponse> = {},
  minutes = 30,
): OrderDetailResponse {
  return {
    id: ORDER_ID,
    status: 'PENDING_PAYMENT',
    paymentDeadline: new Date(Date.now() + minutes * 60_000).toISOString(),
    createdAt: new Date().toISOString(),
    lines: [
      {
        id: 'l-1',
        productId: 'p-1',
        title: 'Frieren, Vol. 11',
        quantity: 1,
        unitPrice: 8990,
        subtotal: 8990,
      },
      {
        id: 'l-2',
        productId: 'p-2',
        title: 'Chainsaw Man, Vol. 15',
        quantity: 2,
        unitPrice: 8990,
        subtotal: 17_980,
      },
    ],
    paymentAttempts: [],
    shippingAddress: {
      recipient: 'Camila Rojas',
      street: 'Av. Providencia 1234',
      additionalInfo: 'Depto. 502',
      commune: 'Providencia',
      region: 'Metropolitana de Santiago',
      phone: '+56 9 8765 4321',
    },
    productsSubtotal: 26_970,
    shippingCost: 3990,
    total: 30_960,
    totalQuantity: 3,
    ...overrides,
  }
}
