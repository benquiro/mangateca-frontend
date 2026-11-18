import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import type { RouteObject } from 'react-router'

import { ApiError } from '@/shared/api/api-error'
import { GENERIC_LOAD_MESSAGE } from '@/shared/api/errors'
import { renderRoutes, visitor } from '@/test/render'
import { server } from '@/test/server'

import { AuthLayout } from './layouts/AuthLayout'
import { StoreLayout } from './layouts/StoreLayout'
import { RootLayout } from './RootLayout'
import { AuthErrorPage, ErrorPage } from './routes/ErrorPage'
import { routes } from './routes'

beforeEach(() => {
  visitor()
  server.use(http.get('/api/v1/genres', () => HttpResponse.json({ content: [] })))
})

describe('store layout', () => {
  it('shows the announcement, header with its landmarks, main content and footer', async () => {
    renderRoutes(routes, '/')

    expect(await screen.findByRole('heading', { level: 1, name: /^Mangateca/ })).toBeInTheDocument()
    expect(screen.getByText(/Envío gratis en compras desde \$50\.000/)).toBeVisible()
    expect(screen.getByRole('banner')).toBeVisible()
    expect(screen.getByRole('search')).toBeVisible()
    expect(
      within(screen.getByRole('navigation', { name: 'Principal' }))
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['Manga', 'Cómics', 'Libros', 'Ofertas'])
    expect(screen.getByRole('main')).toBeVisible()
    expect(screen.getByRole('contentinfo')).toBeVisible()
  })

  it('has icon links for the wishlist and the cart with accessible names', async () => {
    renderRoutes(routes, '/')
    const header = within(await screen.findByRole('banner'))

    expect(header.getByRole('link', { name: 'Lista de deseos' })).toHaveAttribute(
      'href',
      '/account/wishlist',
    )
    expect(header.getByRole('link', { name: 'Carrito' })).toHaveAttribute('href', '/cart')
    expect(header.getByRole('link', { name: 'Mangateca, ir al inicio' })).toHaveAttribute(
      'href',
      '/',
    )
  })

  it('puts "Saltar al contenido" first in the tab order and it targets the main content', async () => {
    renderRoutes(routes, '/')
    await screen.findByRole('main')

    await userEvent.tab()

    const skip = screen.getByRole('link', { name: 'Saltar al contenido' })
    expect(skip).toHaveFocus()
    expect(skip).toHaveAttribute('href', '#main')
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main')
  })

  it('lets the main navigation wrap on narrow screens so no section is cut off', async () => {
    renderRoutes(routes, '/')

    expect(await screen.findByRole('navigation', { name: 'Principal' })).toHaveClass('flex-wrap')
  })

  it('marks the current section in the main navigation', async () => {
    renderRoutes(routes, '/manga')

    const nav = within(await screen.findByRole('navigation', { name: 'Principal' }))

    expect(nav.getByRole('link', { name: 'Manga', current: 'page' })).toBeVisible()
    expect(nav.getByRole('link', { name: 'Cómics' })).not.toHaveAttribute('aria-current')
  })

  it('navigates without reloading when a link is chosen', async () => {
    const router = renderRoutes(routes, '/')
    const nav = within(await screen.findByRole('navigation', { name: 'Principal' }))
    await userEvent.click(nav.getByRole('link', { name: 'Ofertas' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/deals'))
  })
})

describe('404 page', () => {
  it('shows the not found page, inside the store layout, for an unknown route', async () => {
    renderRoutes(routes, '/esto/no/existe')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'No encontramos esta página' }),
    ).toHaveFocus()
    expect(screen.getByText('Error 404')).toBeVisible()
    expect(screen.getByText(/Puede que la dirección esté mal escrita/)).toBeVisible()
    expect(screen.getByRole('link', { name: 'Ir al inicio' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'Ver novedades' })).toHaveAttribute(
      'href',
      '/catalog?sort=createdAt,desc',
    )
    expect(screen.getByRole('banner')).toBeVisible()
    expect(screen.getByRole('contentinfo')).toBeVisible()
  })
})

describe('error page', () => {
  function Broken({ error }: { error: unknown }): never {
    throw error
  }
  const withBrokenPage = (error: unknown): RouteObject[] => [
    {
      Component: RootLayout,
      children: [
        {
          Component: StoreLayout,
          children: [
            {
              ErrorBoundary: ErrorPage,
              children: [{ path: 'roto', element: <Broken error={error} /> }],
            },
          ],
        },
      ],
    },
  ]

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
  })
  afterEach(() => vi.restoreAllMocks())

  it('shows the generic error in place of the page, keeping the header, with its actions', async () => {
    renderRoutes(withBrokenPage(new Error('boom')), '/roto')

    expect(await screen.findByRole('heading', { level: 1, name: 'Algo salió mal' })).toHaveFocus()
    expect(screen.getByText(GENERIC_LOAD_MESSAGE)).toBeVisible()
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeEnabled()
    expect(screen.getByRole('link', { name: 'Ir al inicio' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'Escríbenos' })).toHaveAttribute('href', '/contact')
    expect(screen.getByRole('banner')).toBeVisible()
    expect(screen.queryByText(/Código de referencia/)).not.toBeInTheDocument()
  })

  it('shows the request id as "Código de referencia" when the API failed', async () => {
    renderRoutes(withBrokenPage(new ApiError({ status: 503, requestId: 'req-8f2a' })), '/roto')

    expect(await screen.findByText('Código de referencia:')).toBeVisible()
    expect(screen.getByText('req-8f2a')).toBeVisible()
  })

  it('renders an auth page error inside the box, without the page padding of MessageLayout', async () => {
    renderRoutes(
      [
        {
          Component: RootLayout,
          children: [
            {
              Component: AuthLayout,
              children: [
                {
                  ErrorBoundary: AuthErrorPage,
                  children: [{ path: 'roto', element: <Broken error={new Error('boom')} /> }],
                },
              ],
            },
          ],
        },
      ],
      '/roto',
    )

    const title = await screen.findByRole('heading', { level: 1, name: 'Algo salió mal' })
    expect(title.closest('[data-slot="message-layout"]')).toBeNull()
  })

  it('logs the failure for support', async () => {
    const boom = new Error('boom')
    renderRoutes(withBrokenPage(boom), '/roto')
    await screen.findByRole('heading', { name: 'Algo salió mal' })

    expect(console.error).toHaveBeenCalledWith('[app] page failed to load', boom)
  })
})
