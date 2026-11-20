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
