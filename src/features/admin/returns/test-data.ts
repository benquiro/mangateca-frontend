import { http, HttpResponse } from 'msw'

import type { ReturnRequestResponse } from '@/shared/api/generated/model'
import { adminCounters } from '@/test/admin'
import { server } from '@/test/server'

export const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString()

const line = {
  orderLineId: 'ol-1',
  productId: 'p-1',
  title: 'Berserk 41',
  quantity: 2,
  unitPrice: 9990,
}

export const pending: ReturnRequestResponse = {
  id: 'a1000000-0000-4000-8000-000000000001',
  orderId: 'f0c18b78-1111-4111-8111-111111111111',
  status: 'PENDING',
  reason: 'DAMAGED',
  comment: 'La portada llegó doblada.',
  createdAt: hoursAgo(5),
  deliveredAt: '2026-11-13T10:00:00Z',
  customer: { id: 'u-9', name: 'Josefa Martínez', email: 'josefa@ejemplo.cl' },
  lines: [line],
  refundAmount: 19980,
  adminComment: null,
  decidedAt: null,
  decidedBy: null,
  receivedAt: null,
  refundedAt: null,
}
export const late: ReturnRequestResponse = {
  ...pending,
  id: 'a2000000-0000-4000-8000-000000000002',
  createdAt: hoursAgo(80),
}
export const accepted: ReturnRequestResponse = {
  ...pending,
  id: 'a3000000-0000-4000-8000-000000000003',
  status: 'ACCEPTED',
  decidedAt: '2026-11-16T10:00:00Z',
  decidedBy: 'admin@mangateca.cl',
}
export const failed: ReturnRequestResponse = {
  ...accepted,
  id: 'a4000000-0000-4000-8000-000000000004',
  status: 'REFUND_FAILED',
  receivedAt: '2026-11-18T10:00:00Z',
}
export const refunded: ReturnRequestResponse = {
  ...failed,
  id: 'a5000000-0000-4000-8000-000000000005',
  status: 'REFUNDED',
  refundedAt: '2026-11-19T10:00:00Z',
}
export const rejected: ReturnRequestResponse = {
  ...pending,
  id: 'a6000000-0000-4000-8000-000000000006',
  status: 'REJECTED',
  reason: 'CHANGED_MIND',
  decidedAt: '2026-11-16T10:00:00Z',
  decidedBy: 'admin@mangateca.cl',
  adminComment: 'Los productos sin defectos no tienen devolución.',
}

export function pageOf(content: unknown[], totalElements = content.length, number = 0) {
  return {
    content,
    page: { number, size: 25, totalElements, totalPages: Math.ceil(totalElements / 25) },
  }
}

/** `GET /admin/return-requests` answers `reply`; the requests are kept to check the query asked. */
export function returnsApi(reply: (params: URLSearchParams) => unknown) {
  const requests: URLSearchParams[] = []
  adminCounters() // the other sidebar counters; the return-requests handler below goes on top of it
  server.use(
    http.get('/api/v1/admin/return-requests', ({ request }) => {
      const params = new URL(request.url).searchParams
      requests.push(params)
      return HttpResponse.json(reply(params) as object)
    }),
  )
  return requests
}
