import { http, HttpResponse } from 'msw'

import { server } from './server'

function page(totalElements: number) {
  return { content: [], page: { number: 0, size: 1, totalElements, totalPages: totalElements } }
}

/**
 * The three calls behind the sidebar counters. Returns the requested paths (with their query) so a
 * test can check what was asked.
 */
export function adminCounters({ paid = 8, returns = 2, messages = 3 } = {}) {
  const requests: string[] = []
  const log = (request: Request) => {
    const { pathname, search } = new URL(request.url)
    requests.push(pathname + search)
  }
  server.use(
    http.get('/api/v1/admin/reports/pending-orders', ({ request }) => {
      log(request)
      return HttpResponse.json({
        orders: [],
        paidCount: paid,
        pendingPaymentCount: 3,
        totalCount: 11,
      })
    }),
    http.get('/api/v1/admin/return-requests', ({ request }) => {
      log(request)
      return HttpResponse.json(page(returns))
    }),
    http.get('/api/v1/admin/contact-messages', ({ request }) => {
      log(request)
      return HttpResponse.json(page(messages))
    }),
  )
  return requests
}

/** `GET /admin/products/{id}/offers`: the offers the product form reads; none by default. */
export function productOffers(offers: unknown[] = []) {
  server.use(http.get('/api/v1/admin/products/:id/offers', () => HttpResponse.json(offers)))
}
