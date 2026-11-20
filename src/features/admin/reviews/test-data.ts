import { http, HttpResponse } from 'msw'

import type { AdminReviewResponse } from '@/shared/api/generated/model'
import { adminCounters } from '@/test/admin'
import { server } from '@/test/server'

export const visible: AdminReviewResponse = {
  id: 'r-1',
  productId: 'p-1',
  productTitle: 'Frieren 11',
  authorId: 'u-1',
  authorDisplayName: 'Camila R.',
  rating: 5,
  title: 'El mejor tomo hasta ahora',
  comment: 'La pelea con Macht está increíble.',
  status: 'VISIBLE',
  createdAt: '2026-11-16T10:00:00Z',
}
export const edited: AdminReviewResponse = {
  ...visible,
  id: 'r-2',
  productId: 'p-2',
  productTitle: 'Berserk 41',
  rating: 4,
  title: undefined,
  comment: 'Buen tomo.',
  editedAt: '2026-11-17T10:00:00Z',
}
export const hidden: AdminReviewResponse = {
  ...visible,
  id: 'r-3',
  productId: 'p-3',
  productTitle: 'Dune',
  authorDisplayName: 'Matías G.',
  rating: 2,
  status: 'HIDDEN',
  hiddenAt: '2026-11-14T10:00:00Z',
  hiddenBy: '3f2c0c6e-0000-4000-8000-000000000001',
  hiddenReason: 'Revela el final del libro.',
}

export const products = [
  { id: 'p-1', title: 'Berserk 40' },
  { id: 'p-2', title: 'Frieren 11' },
]

export function pageOf(content: unknown[], totalElements = content.length, number = 0) {
  return {
    content,
    page: { number, size: 25, totalElements, totalPages: Math.ceil(totalElements / 25) },
  }
}

/** `GET /admin/reviews` answers `reply`; the requests are kept to check the query asked. */
export function reviewsApi(reply: (params: URLSearchParams) => unknown) {
  const requests: URLSearchParams[] = []
  adminCounters()
  server.use(
    http.get('/api/v1/admin/reviews', ({ request }) => {
      const params = new URL(request.url).searchParams
      requests.push(params)
      return HttpResponse.json(reply(params) as object)
    }),
    http.get('/api/v1/admin/products', () => HttpResponse.json(pageOf(products))),
  )
  return requests
}
