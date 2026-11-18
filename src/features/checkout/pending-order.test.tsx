import { screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import { CUSTOMER, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

import { cartOf, order, ORDER_ID, page } from './test-data'

function cartPage(pending: ReturnType<typeof order>[]) {
  signedIn(CUSTOMER)
  server.use(
    http.get('/api/v1/carts/me', () => HttpResponse.json(cartOf([]))),
    http.get('/api/v1/orders', ({ request }) => {
      expect(new URL(request.url).searchParams.get('status')).toBe('PENDING_PAYMENT')
      return HttpResponse.json(page(pending.map((o) => ({ id: o.id, status: o.status }))))
    }),
    http.get('/api/v1/orders/:id', () => HttpResponse.json(pending[0])),
    http.get('/api/v1/genres', () => HttpResponse.json({ content: [] })),
    http.get('/api/v1/products/:id/related', () => HttpResponse.json([])),
  )
}

describe('pending order on the cart', () => {
  it('shows the banner with the number, the countdown and "Continuar al pago" over the empty cart', async () => {
    cartPage([order({}, 27)])
    renderRoutes(routes, '/cart')

    const banner = (await screen.findByText('Tienes un pedido pendiente de pago')).closest(
      '[role="status"]',
    )! as HTMLElement
    expect(within(banner).getByText('Tienes un pedido pendiente de pago')).toBeVisible()
    expect(banner).toHaveTextContent(
      /Pedido #3B74B152 · quedan 2[67]:\d\d para pagarlo\. Tus productos siguen apartados\./,
    )
    expect(within(banner).getByRole('link', { name: 'Continuar al pago' })).toHaveAttribute(
      'href',
      `/checkout/${ORDER_ID}/payment`,
    )
    expect(screen.getByRole('heading', { name: 'Tu carrito está vacío' })).toBeVisible()
    expect(banner).not.toHaveClass('bg-notice-warning-bg')
  })

  it('turns amber with under five minutes left', async () => {
    cartPage([order({}, 4)])
    renderRoutes(routes, '/cart')

    const title = await screen.findByText('Tienes un pedido pendiente de pago')
    expect(title.closest('[role="status"]')).toHaveClass('bg-notice-warning-bg')
  })

  it('does not show it when the order ran out of time', async () => {
    cartPage([order({}, -1)])
    renderRoutes(routes, '/cart')

    await screen.findByRole('heading', { name: 'Tu carrito está vacío' })
    expect(screen.queryByText('Tienes un pedido pendiente de pago')).not.toBeInTheDocument()
  })

  it('does not show it when there is no pending order', async () => {
    cartPage([])
    renderRoutes(routes, '/cart')

    await screen.findByRole('heading', { name: 'Tu carrito está vacío' })
    expect(screen.queryByText('Tienes un pedido pendiente de pago')).not.toBeInTheDocument()
  })
})
