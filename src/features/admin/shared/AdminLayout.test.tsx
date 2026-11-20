import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import { ADMIN, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

function page(totalElements: number) {
  return { content: [], page: { number: 0, size: 1, totalElements, totalPages: totalElements } }
}

function adminApi({ paid = 8, returns = 2, messages = 3 } = {}) {
  const requests: string[] = []
  server.use(
    http.get('/api/v1/admin/reports/pending-orders', ({ request }) => {
      requests.push(new URL(request.url).pathname)
      return HttpResponse.json({ orders: [], paidCount: paid, pendingPaymentCount: 3, totalCount: 11 })
    }),
    http.get('/api/v1/admin/return-requests', ({ request }) => {
      requests.push(new URL(request.url).pathname + new URL(request.url).search)
      return HttpResponse.json(page(returns))
    }),
    http.get('/api/v1/admin/contact-messages', ({ request }) => {
      requests.push(new URL(request.url).pathname + new URL(request.url).search)
      return HttpResponse.json(page(messages))
    }),
  )
  return requests
}

async function renderAdmin() {
  signedIn(ADMIN)
  renderRoutes(routes, '/admin')
  return within(await screen.findByRole('navigation', { name: 'Administración' }))
}

describe('admin layout', () => {
  it('lists the thirteen pages in their five groups and marks the current one', async () => {
    adminApi()
    const nav = await renderAdmin()

    expect(nav.getAllByRole('link').map((link) => link.textContent?.replace(/\d+$/, ''))).toEqual([
      'Panel',
      'Productos',
      'Inventario',
      'Series',
      'Clasificaciones',
      'Colecciones',
      'Pedidos',
      'Devoluciones',
      'Usuarios',
      'Reseñas',
      'Mensajes',
      'Boletín',
      'Auditoría',
    ])
    expect(nav.getByText('Catálogo')).toBeVisible()
    expect(nav.getByText('Ventas')).toBeVisible()
    expect(nav.getByText('Clientes')).toBeVisible()
    expect(nav.getByText('Sistema')).toBeVisible()
    expect(nav.getByRole('link', { name: 'Panel' })).toHaveAttribute('aria-current', 'page')
    expect(nav.getByRole('link', { name: /^Pedidos/ })).toHaveAttribute('href', '/admin/orders')
    expect(nav.getByRole('link', { name: 'Auditoría' })).toHaveAttribute('href', '/admin/audit-log')
  })

  it('takes the counters from the paid orders, pending returns and pending messages', async () => {
    const requests = adminApi({ paid: 8, returns: 2, messages: 3 })
    const nav = await renderAdmin()

    expect(await nav.findByLabelText('8 por atender')).toHaveTextContent('8')
    expect(nav.getByRole('link', { name: /^Pedidos/ })).toContainElement(
      nav.getByLabelText('8 por atender'),
    )
    expect(await nav.findByLabelText('2 por atender')).toBeVisible()
    expect(await nav.findByLabelText('3 por atender')).toBeVisible()
    expect(requests).toEqual(
      expect.arrayContaining([
        '/api/v1/admin/reports/pending-orders',
        '/api/v1/admin/return-requests?status=PENDING&size=1',
        '/api/v1/admin/contact-messages?status=PENDING&size=1',
      ]),
    )
  })

  it('shows no counter when there is nothing to attend or the count cannot be loaded', async () => {
    adminApi({ paid: 0, returns: 0 })
    server.use(
      http.get('/api/v1/admin/contact-messages', () => HttpResponse.json({}, { status: 500 })),
    )
    const nav = await renderAdmin()

    await waitFor(() => expect(nav.getByRole('link', { name: 'Devoluciones' })).toBeVisible())
    expect(nav.queryByLabelText(/por atender/)).not.toBeInTheDocument()
    expect(nav.getByRole('link', { name: 'Mensajes' })).toBeVisible()
  })

  it('has the skip link, the main landmark and a footer with the store link and the account', async () => {
    adminApi()
    await renderAdmin()

    expect(screen.getByRole('link', { name: 'Saltar al contenido' })).toHaveAttribute(
      'href',
      '#main',
    )
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main')
    expect(screen.getByRole('link', { name: /Ver la tienda/ })).toHaveAttribute('href', '/')
    expect(screen.getByText('Ana Admin')).toBeVisible()
    expect(screen.getByText('camila@ejemplo.cl')).toBeVisible()
    expect(screen.getByText('AA')).toBeVisible()
  })

  it('signs out from the account block', async () => {
    adminApi()
    let loggedOut = false
    server.use(
      http.post('/api/v1/auth/logout', () => {
        loggedOut = true
        return new HttpResponse(null, { status: 204 })
      }),
    )
    await renderAdmin()

    await userEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }))

    await waitFor(() => expect(loggedOut).toBe(true))
  })
})
