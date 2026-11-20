import { http, HttpResponse } from 'msw'

import type { AdminClassificationResponse } from '@/shared/api/generated/model'
import { adminCounters } from '@/test/admin'
import { server } from '@/test/server'

import type { ClassificationKind } from './kinds'

export const used: AdminClassificationResponse = { id: 'g-1', name: 'Seinen', productCount: 12 }
export const single: AdminClassificationResponse = { id: 'g-3', name: 'Josei', productCount: 1 }
export const free: AdminClassificationResponse = { id: 'g-2', name: 'Mecha', productCount: 0 }

export function pageOf(content: unknown[], totalElements = content.length, number = 0) {
  return {
    content,
    page: { number, size: 25, totalElements, totalPages: Math.ceil(totalElements / 25) },
  }
}

export type Listed = { kind: ClassificationKind; params: URLSearchParams }

/**
 * `GET /admin/{genres,authors,publishers}` answer `reply`; the requests are kept to check what was
 * asked. The calls of one item are the tab counts, the others are the table.
 */
export function classificationsApi(
  reply: (kind: ClassificationKind, params: URLSearchParams) => unknown,
) {
  const requests: Listed[] = []
  adminCounters()
  server.use(
    ...(['genres', 'authors', 'publishers'] as const).map((kind) =>
      http.get(`/api/v1/admin/${kind}`, ({ request }) => {
        const params = new URL(request.url).searchParams
        requests.push({ kind, params })
        return HttpResponse.json(reply(kind, params) as object)
      }),
    ),
  )
  return requests
}

/** The requests of the table itself, not the tab counts. */
export const tableCalls = (requests: Listed[]) =>
  requests.filter(({ params }) => params.get('size') === '25')

export type Write = { method: string; path: string; body: unknown }

/** Every `POST` and `PUT` of the admin classification endpoints answers 200 and is kept for the test. */
export function writesApi() {
  const calls: Write[] = []
  const answer =
    (method: string) =>
    async ({ request }: { request: Request }) => {
      calls.push({ method, path: new URL(request.url).pathname, body: await request.json() })
      return HttpResponse.json({ id: 'new-1', name: 'Nuevo', productCount: 0 })
    }
  server.use(
    http.post('/api/v1/admin/:kind', answer('POST')),
    http.put('/api/v1/admin/:kind/:id', answer('PUT')),
    http.put('/api/v1/admin/:kind/:id/profile', answer('PUT')),
  )
  return calls
}

/** The public profile the edit dialog reads: the admin list does not carry biography or image. */
export function profileApi(kind: 'authors' | 'publishers', profile: Record<string, unknown>) {
  server.use(http.get(`/api/v1/${kind}/:id`, () => HttpResponse.json(profile)))
}
