import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import { problem, renderRoutes, visitor } from '@/test/render'
import { server } from '@/test/server'

describe('newsletter unsubscribe (T31)', () => {
  it('asks first and only unsubscribes on "Darme de baja", sending the link token', async () => {
    visitor()
    const bodies: unknown[] = []
    server.use(
      http.post('/api/v1/newsletter-unsubscriptions', async ({ request }) => {
        bodies.push(await request.json())
        return new HttpResponse(null, { status: 204 })
      }),
    )
    renderRoutes(routes, '/newsletter/unsubscribe?token=abc123')

    expect(
      await screen.findByRole('heading', { name: '¿Darte de baja del boletín?' }),
    ).toBeVisible()
    expect(bodies).toEqual([])
    expect(screen.getByRole('link', { name: 'Seguir suscrito' })).toHaveAttribute('href', '/')

    await userEvent.click(screen.getByRole('button', { name: 'Darme de baja' }))

    expect(await screen.findByRole('heading', { name: 'Te diste de baja' })).toBeVisible()
    expect(bodies).toEqual([{ token: 'abc123' }])
    expect(screen.getByRole('link', { name: 'Suscríbete otra vez' })).toHaveAttribute(
      'href',
      '/#newsletter',
    )
  })

  it('shows the failure and keeps the button when the request fails', async () => {
    visitor()
    server.use(http.post('/api/v1/newsletter-unsubscriptions', () => problem(500)))
    renderRoutes(routes, '/newsletter/unsubscribe?token=abc123')

    await userEvent.click(await screen.findByRole('button', { name: 'Darme de baja' }))

    expect(await screen.findByRole('alert')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Darme de baja' })).toBeEnabled()
  })
})

describe('newsletter confirmation (T32)', () => {
  it('confirms the subscription with the link token', async () => {
    visitor()
    const bodies: unknown[] = []
    server.use(
      http.post('/api/v1/newsletter-subscription-confirmations', async ({ request }) => {
        bodies.push(await request.json())
        return new HttpResponse(null, { status: 204 })
      }),
    )
    renderRoutes(routes, '/newsletter/confirm?token=tok-1')

    expect(await screen.findByRole('heading', { name: 'Suscripción confirmada' })).toBeVisible()
    expect(bodies).toEqual([{ token: 'tok-1' }])
    expect(screen.getByRole('link', { name: 'Volver a la tienda' })).toHaveAttribute('href', '/')
  })

  it('shows "Este enlace ya no sirve" on newsletter-link-invalid', async () => {
    visitor()
    server.use(
      http.post('/api/v1/newsletter-subscription-confirmations', () =>
        problem(404, { type: 'urn:mangateca:problem:newsletter-link-invalid', status: 404 }),
      ),
    )
    renderRoutes(routes, '/newsletter/confirm?token=old')

    expect(await screen.findByRole('heading', { name: 'Este enlace ya no sirve' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Suscribirme otra vez' })).toHaveAttribute(
      'href',
      '/#newsletter',
    )
  })

  it('treats a link without token as invalid, without calling the API', async () => {
    visitor()
    const calls = vi.fn()
    server.use(
      http.post('/api/v1/newsletter-subscription-confirmations', () => {
        calls()
        return new HttpResponse(null, { status: 204 })
      }),
    )
    renderRoutes(routes, '/newsletter/confirm')

    expect(await screen.findByRole('heading', { name: 'Este enlace ya no sirve' })).toBeVisible()
    await waitFor(() => expect(calls).not.toHaveBeenCalled())
  })
})
