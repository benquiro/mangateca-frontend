import { screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'

import { ADMIN, CUSTOMER, renderRoutes, signedIn, visitor } from '@/test/render'
import { server } from '@/test/server'

import { routes } from '../routes'

describe('/admin guard', () => {
  it('sends a visitor to sign-in and back to /admin afterwards', async () => {
    visitor()
    const router = renderRoutes(routes, '/admin')

    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
    expect(router.state.location.search).toBe('?redirect=%2Fadmin')
  })

  it('shows a customer the 403 page without the panel and without calling the admin API', async () => {
    signedIn(CUSTOMER)
    const adminCalls: string[] = []
    server.use(
      http.get('/api/v1/admin/*', ({ request }) => {
        adminCalls.push(request.url)
        return HttpResponse.json({})
      }),
    )
    renderRoutes(routes, '/admin')

    expect(await screen.findByText('No tienes permiso para hacer esto.')).toBeVisible()
    expect(screen.getByText('Error 403')).toBeVisible()
    expect(screen.queryByRole('heading', { level: 1, name: 'Panel' })).not.toBeInTheDocument()
    expect(adminCalls).toEqual([])
  })

  it('lets an administrator in and keeps the store header out of the admin pages', async () => {
    signedIn(ADMIN)
    renderRoutes(routes, '/admin')

    expect(await screen.findByRole('heading', { level: 1, name: 'Panel' })).toBeVisible()
    expect(screen.queryByRole('banner')).not.toBeInTheDocument()
  })
})
