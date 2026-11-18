import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import type { RouteObject } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { RootLayout } from '@/app/RootLayout'
import { StoreLayout } from '@/app/layouts/StoreLayout'
import type { CartItemResponse, CartResponse } from '@/shared/api/generated/model'
import { CUSTOMER, problem, renderRoutes, signedIn, visitor } from '@/test/render'
import { server } from '@/test/server'

import { CartPage } from './CartPage'

const line = (overrides: Partial<CartItemResponse> = {}): CartItemResponse => ({
  productId: 'p-1',
  title: 'Frieren, Vol. 11',
  quantity: 1,
  unitPrice: 8990,
  subtotal: 8990,
  status: 'AVAILABLE',
  ...overrides,
})

function cartOf(items: CartItemResponse[]): CartResponse {
  const subtotal = items.reduce((sum, item) => sum + (item.subtotal ?? 0), 0)
  return {
    items,
    productsSubtotal: subtotal,
    missingForFreeShipping: Math.max(0, 50_000 - subtotal),
    shippingCost: 3990,
    total: subtotal + 3990,
    totalQuantity: items.reduce((sum, item) => sum + (item.quantity ?? 0), 0),
  }
}

const routes: RouteObject[] = [
  {
    Component: RootLayout,
    children: [{ Component: StoreLayout, children: [{ path: 'cart', Component: CartPage }] }],
  },
]

const related = [
  { id: 'p-1', title: 'Frieren, Vol. 11', price: 8990, available: true },
  { id: 'r-1', title: 'Dandadan, Vol. 9', price: 8990, available: true },
  { id: 'r-2', title: 'Akira, Vol. 3', price: 29990, available: true },
]

beforeEach(() => {
  localStorage.clear()
  visitor()
  server.use(http.get('/api/v1/genres', () => HttpResponse.json({ content: [] })))
})

function accountWithCart(cart: CartResponse) {
  signedIn(CUSTOMER)
  server.use(http.get('/api/v1/carts/me', () => HttpResponse.json(cart)))
}

describe('cart recommendations (K2)', () => {
  it('shows "También te puede gustar" with the related products not already in the cart', async () => {
    accountWithCart(cartOf([line()]))
    server.use(
      http.get('/api/v1/products/p-1/related', () => HttpResponse.json(related)),
      http.get('/api/v1/users/me/wishlist-product-ids', () =>
        HttpResponse.json({ productIds: [] }),
      ),
    )
    renderRoutes(routes, '/cart')
    const section = (
      await screen.findByRole('heading', { name: 'También te puede gustar' })
    ).closest('section')!
    expect(within(section).getByText('Recomendados')).toBeInTheDocument()
    expect(within(section).getByRole('heading', { name: 'Dandadan, Vol. 9' })).toBeVisible()
    expect(within(section).getByRole('heading', { name: 'Akira, Vol. 3' })).toBeVisible()
    expect(
      within(section).queryByRole('heading', { name: 'Frieren, Vol. 11' }),
    ).not.toBeInTheDocument()
  })

  it('hides the row when the request fails', async () => {
    accountWithCart(cartOf([line()]))
    server.use(http.get('/api/v1/products/p-1/related', () => problem(500)))
    renderRoutes(routes, '/cart')
    await screen.findByRole('heading', { name: 'Frieren, Vol. 11' })
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)))
    expect(
      screen.queryByRole('heading', { name: 'También te puede gustar' }),
    ).not.toBeInTheDocument()
  })

  it('hides the row when nothing is related', async () => {
    accountWithCart(cartOf([line()]))
    server.use(http.get('/api/v1/products/p-1/related', () => HttpResponse.json([])))
    renderRoutes(routes, '/cart')
    await screen.findByRole('heading', { name: 'Frieren, Vol. 11' })
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)))
    expect(
      screen.queryByRole('heading', { name: 'También te puede gustar' }),
    ).not.toBeInTheDocument()
  })
})

describe('"Deshacer" (K4)', () => {
  afterEach(() => vi.useRealTimers())

  it('stays on screen with the focus after the old 5 s window', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const frieren = line()
    const saga = line({ productId: 'p-2', title: 'Saga, Vol. 11', subtotal: 17_990 })
    accountWithCart(cartOf([frieren, saga]))
    server.use(
      http.get('/api/v1/products/:id/related', () => HttpResponse.json([])),
      http.delete('/api/v1/carts/me/items/:productId', () => HttpResponse.json(cartOf([frieren]))),
    )
    renderRoutes(routes, '/cart')
    await screen.findByRole('heading', { name: 'Saga, Vol. 11' })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    await user.click(screen.getByRole('button', { name: 'Quitar Saga, Vol. 11 del carrito' }))
    const undo = await screen.findByRole('button', { name: 'Deshacer' })
    expect(undo).toHaveFocus()

    act(() => vi.advanceTimersByTime(6000))
    expect(screen.getByRole('button', { name: 'Deshacer' })).toHaveFocus()
  })
})
