import { http, HttpResponse } from 'msw'

import type { AdminSeriesResponse } from '@/shared/api/generated/model'
import { adminCounters } from '@/test/admin'
import { server } from '@/test/server'

export const berserk: AdminSeriesResponse = {
  id: 's-1',
  name: 'Berserk',
  description: 'Un mercenario cargado de venganza en un mundo de demonios.',
  type: 'MANGA',
  productCount: 41,
  volumeCount: 38,
  coverUrl: 'https://example.com/berserk.jpg',
}
export const draft: AdminSeriesResponse = {
  id: 's-2',
  name: 'Frieren',
  description: 'Una maga elfa recorre el mundo después de la gran aventura.',
  type: null,
  productCount: 0,
  volumeCount: 0,
  coverUrl: null,
}
export const single: AdminSeriesResponse = {
  ...draft,
  id: 's-3',
  name: 'Dune',
  type: 'LIBRO',
  productCount: 1,
  volumeCount: 1,
}

export function pageOf(content: unknown[], totalElements = content.length, number = 0) {
  return {
    content,
    page: { number, size: 25, totalElements, totalPages: Math.ceil(totalElements / 25) },
  }
}

/** `GET /admin/series` answers `reply`; the requests are kept to check what was asked. */
export function seriesApi(reply: (params: URLSearchParams) => unknown) {
  const requests: URLSearchParams[] = []
  adminCounters()
  server.use(
    http.get('/api/v1/admin/series', ({ request }) => {
      const params = new URL(request.url).searchParams
      requests.push(params)
      return HttpResponse.json(reply(params) as object)
    }),
  )
  return requests
}

/** The requests of the table itself, not the one that counts the series. */
export const tableCalls = (requests: URLSearchParams[]) =>
  requests.filter((params) => params.get('size') === '25')

export type Write = { method: string; path: string; body: unknown }

/** `POST` and `PUT` of a series answer 200 and are kept for the test. */
export function writesApi() {
  const calls: Write[] = []
  const answer =
    (method: string) =>
    async ({ request }: { request: Request }) => {
      calls.push({ method, path: new URL(request.url).pathname, body: await request.json() })
      return HttpResponse.json(berserk)
    }
  server.use(
    http.post('/api/v1/admin/series', answer('POST')),
    http.put('/api/v1/admin/series/:id', answer('PUT')),
  )
  return calls
}
