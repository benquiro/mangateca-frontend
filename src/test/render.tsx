import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import type { ReactElement } from 'react'
import {
  createMemoryRouter,
  MemoryRouter,
  RouterProvider,
  useLocation,
  type RouteObject,
} from 'react-router'

import { SessionProvider } from '@/app/session/SessionProvider'

import { server } from './server'

const PROBLEM = { 'Content-Type': 'application/problem+json' }

export function problem(status: number, body: Record<string, unknown> = {}, headers = {}) {
  return HttpResponse.json(body, { status, headers: { ...PROBLEM, ...headers } })
}

const EMPTY_CART = {
  items: [],
  missingForFreeShipping: 0,
  productsSubtotal: 0,
  shippingCost: 0,
  total: 0,
  totalQuantity: 0,
}

export interface TestUser {
  id: string
  displayName: string
  email: string
  role: 'CUSTOMER' | 'ADMIN'
}

export const CUSTOMER: TestUser = {
  id: 'u-1',
  displayName: 'Camila Rojas',
  email: 'camila@ejemplo.cl',
  role: 'CUSTOMER',
}
export const ADMIN: TestUser = { ...CUSTOMER, id: 'u-2', displayName: 'Ana Admin', role: 'ADMIN' }

/** A visitor: the refresh cookie is missing, so the session starts anonymous. */
export function visitor() {
  server.use(http.post('/api/v1/auth/refresh', () => problem(401)))
}

/** A signed-in account recovered from the refresh cookie. */
export function signedIn(user: TestUser) {
  server.use(
    http.post('/api/v1/auth/refresh', () =>
      HttpResponse.json({ access_token: 'token', token_type: 'Bearer', expires_in: 900 }),
    ),
    http.get('/api/v1/auth/me', () => HttpResponse.json(user)),
    // Every store page loads the cart for the header counter; a test overrides it when it matters.
    http.get('/api/v1/carts/me', () => HttpResponse.json(EMPTY_CART)),
    // "Mi cuenta" offers the products still to review; none by default.
    http.get('/api/v1/users/me/reviewable-products', () =>
      HttpResponse.json({
        content: [],
        page: { number: 0, size: 5, totalElements: 0, totalPages: 0 },
      }),
    ),
    // The cart and the checkout look for an order waiting for payment; none by default.
    http.get('/api/v1/orders', () =>
      HttpResponse.json({
        content: [],
        page: { number: 0, size: 1, totalElements: 0, totalPages: 0 },
      }),
    ),
  )
}

export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
}

/** Shows the current URL so tests can assert where a navigation ended. */
export function LocationProbe() {
  const { pathname, search } = useLocation()
  return <p data-testid="location">{pathname + search}</p>
}

/** Component under test with query client, router and session (default: visitor). */
export function renderWithApp(ui: ReactElement, { route = '/' } = {}) {
  const queryClient = createTestQueryClient()
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>
        <SessionProvider navigate={() => undefined}>
          {ui}
          <LocationProbe />
        </SessionProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

/** The real route table at a given URL. */
export function renderRoutes(routes: RouteObject[], route: string) {
  const router = createMemoryRouter(routes, { initialEntries: [route] })
  const queryClient = createTestQueryClient()
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  return router
}
