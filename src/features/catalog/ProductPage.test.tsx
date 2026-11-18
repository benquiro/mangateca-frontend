import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import { renderRoutes, visitor } from '@/test/render'
import { server } from '@/test/server'

beforeEach(() => {
  visitor()
  server.use(
    http.get('/api/v1/products/p-1', () =>
      HttpResponse.json({
        id: 'p-1',
        title: 'Frieren, Vol. 11',
        price: 8990,
        synopsis: 'Sinopsis.',
      }),
    ),
    http.get('/api/v1/stock-availabilities', () =>
      HttpResponse.json([{ productId: 'p-1', available: true }]),
    ),
    http.get('/api/v1/products/p-1/reviews', () =>
      HttpResponse.json({
        content: [],
        page: { number: 0, size: 4, totalElements: 0, totalPages: 0 },
      }),
    ),
    http.get('/api/v1/products/p-1/related', () => HttpResponse.json([])),
    http.get('/api/v1/genres', () => HttpResponse.json({ content: [], page: {} })),
  )
})

it('puts the purchase box between the title and the synopsis (mobile order, D2)', async () => {
  renderRoutes(routes, '/products/p-1')

  const title = await screen.findByRole('heading', { level: 1, name: 'Frieren, Vol. 11' })
  const box = screen.getByRole('complementary', { name: 'Comprar' })
  const synopsis = screen.getByRole('heading', { name: 'Sinopsis' })
  expect(title.compareDocumentPosition(box) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  expect(box.compareDocumentPosition(synopsis) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
})
