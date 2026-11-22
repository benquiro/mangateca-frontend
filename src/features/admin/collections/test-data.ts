import { http, HttpResponse } from 'msw'

import type { AdminCollectionResponse } from '@/shared/api/generated/model'
import { adminCounters } from '@/test/admin'
import { server } from '@/test/server'

const base = { createdAt: '2026-11-01T10:00:00Z', updatedAt: '2026-11-01T10:00:00Z' }
export const coleccionismo: AdminCollectionResponse = {
  ...base,
  id: 'c-1',
  slug: 'coleccionismo',
  title: 'Coleccionismo',
  description: 'Ediciones especiales para quienes guardan sus tomos.',
  imageUrl: 'https://example.com/coleccionismo.jpg',
  position: 1,
  status: 'PUBLISHED',
}
export const principal: AdminCollectionResponse = {
  ...base,
  id: 'c-2',
  slug: 'bloque-principal',
  title: 'Bloque principal',
  description: null,
  imageUrl: null,
  position: 2,
  status: 'PUBLISHED',
}
export const proximamente: AdminCollectionResponse = {
  ...base,
  id: 'c-3',
  slug: 'proximamente',
  title: 'Próximamente',
  description: 'Lo que llega pronto.',
  imageUrl: null,
  position: 3,
  status: 'DRAFT',
}

/** What each collection holds, as its detail says: a count, or the products themselves. */
type Held = number | { id: string; title: string }[]
const PRODUCTS: Record<string, Held> = { 'c-1': 3, 'c-2': 1, 'c-3': 0 }

export function pageOf(content: unknown[], totalElements = content.length) {
  return {
    content,
    page: { number: 0, size: 100, totalElements, totalPages: 1 },
  }
}

export type Call = { method: string; path: string; body?: unknown }

/**
 * A small admin API for collections that remembers what is saved: the list answers in the order
 * the API sorts it (position, then address), so a move can be followed from end to end. Every
 * write is kept for the test.
 */
export function collectionsApi(
  initial: AdminCollectionResponse[] = [coleccionismo, principal, proximamente],
  held: Record<string, Held> = PRODUCTS,
) {
  const products = { ...held }
  const store = initial.map((item) => ({ ...item }))
  const calls: Call[] = []
  const lists: URLSearchParams[] = []
  adminCounters()
  server.use(
    http.get('/api/v1/admin/collections', ({ request }) => {
      lists.push(new URL(request.url).searchParams)
      const sorted = [...store].sort(
        (a, b) =>
          (a.position ?? 0) - (b.position ?? 0) || (a.slug ?? '').localeCompare(b.slug ?? ''),
      )
      return HttpResponse.json(
        pageOf(
          sorted.map((item) => {
            const has = products[item.id ?? ''] ?? 0
            const count = typeof has === 'number' ? has : has.length
            return { ...item, productCount: count, coverUrls: [] }
          }),
        ),
      )
    }),
    http.get('/api/v1/admin/collections/:id', ({ params }) => {
      const item = store.find(({ id }) => id === params.id)
      const has = products[String(params.id)] ?? 0
      const list =
        typeof has === 'number'
          ? Array.from({ length: has }, (_, n) => ({ id: `p-${n}`, title: `Producto ${n}` }))
          : has
      return HttpResponse.json({
        ...item,
        products: list.map((product) => ({ ...product, status: 'PUBLISHED' })),
      })
    }),
    // Like the API: the collection takes the place and the ones from there on go one place down.
    http.put('/api/v1/admin/collections/:id/position', async ({ request, params }) => {
      const body = (await request.json()) as { position: number }
      calls.push({ method: 'PUT', path: new URL(request.url).pathname, body })
      const item = store.find(({ id }) => id === params.id)!
      for (const other of store) {
        if (other !== item && (other.position ?? 0) >= body.position) other.position! += 1
      }
      item.position = body.position
      return HttpResponse.json(item)
    }),
    http.put('/api/v1/admin/collections/:id/status', async ({ request, params }) => {
      const body = (await request.json()) as { status: AdminCollectionResponse['status'] }
      calls.push({ method: 'PUT', path: new URL(request.url).pathname, body })
      const item = store.find(({ id }) => id === params.id)!
      item.status = body.status
      return HttpResponse.json(item)
    }),
    http.put('/api/v1/admin/collections/:id', async ({ request, params }) => {
      const body = (await request.json()) as AdminCollectionResponse
      calls.push({ method: 'PUT', path: new URL(request.url).pathname, body })
      const item = store.find(({ id }) => id === params.id)!
      Object.assign(item, body)
      return HttpResponse.json(item)
    }),
    http.post('/api/v1/admin/collections', async ({ request }) => {
      const body = (await request.json()) as AdminCollectionResponse
      calls.push({ method: 'POST', path: new URL(request.url).pathname, body })
      const item = { ...base, id: 'c-9', status: 'DRAFT' as const, ...body }
      store.push(item)
      return HttpResponse.json(item, { status: 201 })
    }),
    http.put('/api/v1/admin/collections/:id/products', async ({ request, params }) => {
      const body = (await request.json()) as { productIds: string[] }
      calls.push({ method: 'PUT', path: new URL(request.url).pathname, body })
      products[String(params.id)] = body.productIds.map((id) => ({ id, title: id }))
      return HttpResponse.json({})
    }),
    http.delete('/api/v1/admin/collections/:id', ({ request, params }) => {
      calls.push({ method: 'DELETE', path: new URL(request.url).pathname })
      store.splice(
        store.findIndex(({ id }) => id === params.id),
        1,
      )
      return new HttpResponse(null, { status: 204 })
    }),
  )
  return { store, calls, lists }
}

export const berserk41 = { id: 'p-41', title: 'Berserk 41', volumeNumber: 41 }
export const frieren11 = { id: 'p-11', title: 'Frieren 11', volumeNumber: 11 }

/** `GET /admin/products` for the picker: it answers `items` (two products by default) and keeps the `q` asked. */
export function productSearch(items: unknown[] = [berserk41, frieren11]) {
  const queries: (string | null)[] = []
  server.use(
    http.get('/api/v1/admin/products', ({ request }) => {
      queries.push(new URL(request.url).searchParams.get('q'))
      return HttpResponse.json(pageOf(items))
    }),
  )
  return queries
}
