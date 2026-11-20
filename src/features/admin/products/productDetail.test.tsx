import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import { adminCounters, productOffers } from '@/test/admin'
import { ADMIN, problem, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

const detail = (overrides: Record<string, unknown> = {}) => ({
  id: 'p-1',
  title: 'Frieren',
  volumeNumber: 11,
  type: 'MANGA',
  status: 'PUBLISHED',
  version: 3,
  coverUrl: 'https://example.com/frieren.jpg',
  synopsis: 'Una elfa mira atrás.',
  authors: [{ id: 'a-1', name: 'Kanehito Yamada' }],
  genres: [{ id: 'g-1', name: 'Fantasía' }],
  images: [],
  publisher: { id: 'pub-1', name: 'Norma' },
  series: { id: 's-1', name: 'Frieren' },
  price: 8990,
  offer: null,
  isbn: null,
  language: 'es',
  pageCount: 192,
  publicationDate: '2025-06-01',
  createdAt: '2026-01-03T10:00:00Z',
  firstPublishedAt: '2026-02-01T10:00:00Z',
  updatedAt: '2026-11-10T10:00:00Z',
  ...overrides,
})

interface Api {
  product: ReturnType<typeof detail>
  gets: number
  statusBodies: unknown[]
  deleted: URLSearchParams[]
}

/** `GET`, status `PUT` and `DELETE` for product `p-1`; each can be replaced by a test. */
function productApi(initial: Record<string, unknown> = {}) {
  const api: Api = { product: detail(initial), gets: 0, statusBodies: [], deleted: [] }
  server.use(
    http.get('/api/v1/admin/products/p-1', () => {
      api.gets += 1
      return HttpResponse.json(api.product)
    }),
    http.put('/api/v1/admin/products/p-1/status', async ({ request }) => {
      const body = (await request.json()) as { status: string; version: number }
      api.statusBodies.push(body)
      api.product = { ...api.product, status: body.status, version: body.version + 1 } as never
      return HttpResponse.json(api.product)
    }),
    http.delete('/api/v1/admin/products/p-1', ({ request }) => {
      api.deleted.push(new URL(request.url).searchParams)
      return new HttpResponse(null, { status: 204 })
    }),
  )
  return api
}

async function renderDetail(route = '/admin/products/p-1') {
  signedIn(ADMIN)
  adminCounters()
  productOffers()
  server.use(
    http.get('/api/v1/admin/products', () =>
      HttpResponse.json({
        content: [],
        page: { number: 0, size: 25, totalElements: 0, totalPages: 0 },
      }),
    ),
    http.get('/api/v1/admin/publishers', () =>
      HttpResponse.json({
        content: [],
        page: { number: 0, size: 100, totalElements: 0, totalPages: 0 },
      }),
    ),
  )
  const router = renderRoutes(routes, route)
  await screen.findByRole('heading', { level: 1 })
  return router
}

/** A problem body the way the API sends it. */
const code = (type: string) => ({ type: `urn:mangateca:problem:${type}` })

const STALE =
  'Otra persona cambió este producto mientras lo editabas. Tus cambios no se guardaron. Recarga para ver la versión actual y vuelve a hacerlos.'

describe('A3 · Producto: cabecera y acciones', () => {
  it('shows the title with its status, the dates and a way back to the list', async () => {
    productApi()
    await renderDetail()
    expect(screen.getByRole('heading', { level: 1, name: 'Frieren 11' })).toBeInTheDocument()
    expect(screen.getByText('Publicado', { selector: 'span' })).toBeInTheDocument()
    expect(
      screen.getByText(
        'Creado el 3 ene. 2026 · Publicado por primera vez el 1 feb. 2026 · Modificado 10 nov. 2026',
      ),
    ).toBeInTheDocument()
    expect(
      within(screen.getByRole('main')).getByRole('link', { name: 'Productos' }),
    ).toHaveAttribute('href', '/admin/products')
  })

  it('leaves out "Publicado por primera vez" while the product never went public', async () => {
    productApi({ status: 'DRAFT', firstPublishedAt: null })
    await renderDetail()
    expect(screen.getByText('Creado el 3 ene. 2026 · Modificado 10 nov. 2026')).toBeInTheDocument()
  })

  it('offers the actions of a published product: see it in the store and withdraw it', async () => {
    productApi({ status: 'PUBLISHED' })
    await renderDetail()
    expect(screen.getByRole('link', { name: /Ver en la tienda/ })).toHaveAttribute(
      'href',
      '/products/p-1',
    )
    expect(screen.getByRole('button', { name: 'Retirar de la tienda' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Eliminar borrador' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Publicar' })).not.toBeInTheDocument()
  })

  it('offers only "Eliminar borrador" and "Publicar" on a draft', async () => {
    productApi({ status: 'DRAFT' })
    await renderDetail()
    expect(screen.getByRole('button', { name: 'Eliminar borrador' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Publicar' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Retirar de la tienda' })).not.toBeInTheDocument()
  })

  it('offers only "Volver a publicar" on a withdrawn product: it can never be deleted', async () => {
    productApi({ status: 'UNPUBLISHED' })
    await renderDetail()
    expect(screen.getByRole('button', { name: 'Volver a publicar' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Eliminar/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Retirar de la tienda' })).not.toBeInTheDocument()
  })

  it('switches between "Datos" and "Stock" with the mouse and the arrow keys', async () => {
    const user = userEvent.setup()
    productApi()
    await renderDetail()
    const data = screen.getByRole('tab', { name: 'Datos' })
    const stock = screen.getByRole('tab', { name: /^Stock/ })
    expect(data).toHaveAttribute('aria-selected', 'true')
    expect(stock).toHaveAttribute('aria-selected', 'false')

    await user.click(stock)
    expect(stock).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', stock.id)

    await user.keyboard('{ArrowLeft}')
    expect(data).toHaveAttribute('aria-selected', 'true')
    expect(data).toHaveFocus()
  })

  it('shows the not-found page for a product that does not exist', async () => {
    signedIn(ADMIN)
    adminCounters()
    server.use(http.get('/api/v1/admin/products/p-9', () => problem(404)))
    renderRoutes(routes, '/admin/products/p-9')
    expect(await screen.findByText('No encontramos esta página')).toBeInTheDocument()
  })

  it('shows an error with "Reintentar" when the product does not load', async () => {
    const user = userEvent.setup()
    signedIn(ADMIN)
    adminCounters()
    let fail = true
    server.use(
      http.get('/api/v1/admin/products/p-1', () =>
        fail ? problem(500) : HttpResponse.json(detail()),
      ),
    )
    renderRoutes(routes, '/admin/products/p-1')
    const retry = await screen.findByRole('button', { name: 'Reintentar' })
    fail = false
    await user.click(retry)
    expect(await screen.findByRole('heading', { level: 1, name: 'Frieren 11' })).toBeInTheDocument()
  })
})

describe('A3 · Producto: publicar, retirar y eliminar', () => {
  it('publishes a draft sending the version it read', async () => {
    const user = userEvent.setup()
    const api = productApi({ status: 'DRAFT', firstPublishedAt: null })
    await renderDetail()

    await user.click(screen.getByRole('button', { name: 'Publicar' }))
    expect(
      await screen.findByText('Publicamos Frieren 11. Ya se ve en la tienda'),
    ).toBeInTheDocument()
    expect(api.statusBodies).toEqual([{ status: 'PUBLISHED', version: 3 }])
    expect(await screen.findByRole('button', { name: 'Retirar de la tienda' })).toBeInTheDocument()
  })

  it('asks before withdrawing, then withdraws', async () => {
    const user = userEvent.setup()
    const api = productApi({ status: 'PUBLISHED' })
    await renderDetail()

    await user.click(screen.getByRole('button', { name: 'Retirar de la tienda' }))
    const dialog = await screen.findByRole('dialog', { name: '¿Retirar Frieren 11 de la tienda?' })
    expect(
      within(dialog).getByText(
        'Deja de verse en el catálogo, la búsqueda y su serie, como si no existiera. Los pedidos ya hechos no cambian. Puedes volver a publicarlo cuando quieras.',
      ),
    ).toBeInTheDocument()
    expect(api.statusBodies).toEqual([])

    await user.click(within(dialog).getByRole('button', { name: 'Retirar de la tienda' }))
    expect(await screen.findByText('Retiramos Frieren 11 de la tienda')).toBeInTheDocument()
    expect(api.statusBodies).toEqual([{ status: 'UNPUBLISHED', version: 3 }])
    expect(await screen.findByRole('button', { name: 'Volver a publicar' })).toBeInTheDocument()
  })

  it('republishes a withdrawn product', async () => {
    const user = userEvent.setup()
    const api = productApi({ status: 'UNPUBLISHED' })
    await renderDetail()
    await user.click(screen.getByRole('button', { name: 'Volver a publicar' }))
    await waitFor(() => expect(api.statusBodies).toEqual([{ status: 'PUBLISHED', version: 3 }]))
  })

  it('deletes a draft after confirming, sending the version, and goes back to the list', async () => {
    const user = userEvent.setup()
    const api = productApi({ status: 'DRAFT' })
    const router = await renderDetail()

    await user.click(screen.getByRole('button', { name: 'Eliminar borrador' }))
    const dialog = await screen.findByRole('dialog', { name: '¿Eliminar este borrador?' })
    expect(
      within(dialog).getByText('Se borran también su stock y su historial. No se puede deshacer.'),
    ).toBeInTheDocument()
    expect(api.deleted).toEqual([])

    await user.click(within(dialog).getByRole('button', { name: 'Eliminar borrador' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/admin/products'))
    expect(api.deleted[0].get('version')).toBe('3')
  })

  it('keeps the dialog open with the reason when the product can no longer be deleted', async () => {
    const user = userEvent.setup()
    productApi({ status: 'DRAFT' })
    server.use(
      http.delete('/api/v1/admin/products/p-1', () => problem(409, code('product-not-deletable'))),
    )
    await renderDetail()

    await user.click(screen.getByRole('button', { name: 'Eliminar borrador' }))
    const dialog = await screen.findByRole('dialog', { name: '¿Eliminar este borrador?' })
    await user.click(within(dialog).getByRole('button', { name: 'Eliminar borrador' }))
    expect(
      await within(dialog).findByText(
        'Solo se pueden eliminar borradores. Retíralo de la tienda en su lugar.',
      ),
    ).toBeInTheDocument()
  })

  it.each([
    ['publish', 'DRAFT', 'Publicar', '/status'],
    ['withdraw', 'PUBLISHED', 'Retirar de la tienda', '/status'],
    ['delete', 'DRAFT', 'Eliminar borrador', ''],
  ])(
    'on stale-version while you %s: red notice with "Recargar"',
    async (_, status, action, suffix) => {
      const user = userEvent.setup()
      const api = productApi({ status })
      server.use(
        http.put(`/api/v1/admin/products/p-1${suffix}`, () => problem(409, code('stale-version'))),
        http.delete(`/api/v1/admin/products/p-1${suffix}`, () =>
          problem(409, code('stale-version')),
        ),
      )
      await renderDetail()
      const before = api.gets

      await user.click(screen.getByRole('button', { name: action }))
      const dialog = screen.queryByRole('dialog')
      if (dialog) await user.click(within(dialog).getByRole('button', { name: action }))

      const notice = await screen.findByRole('alert')
      expect(notice).toHaveTextContent(STALE)
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

      // The newer version arrives only when the admin asks for it.
      expect(api.gets).toBe(before)
      api.product = detail({ status, version: 4, title: 'Frieren (nuevo)' }) as never
      await user.click(within(notice).getByRole('button', { name: 'Recargar' }))
      expect(
        await screen.findByRole('heading', { level: 1, name: 'Frieren (nuevo) 11' }),
      ).toBeInTheDocument()
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    },
  )

  it('on status-transition-not-allowed: shows the notice and reloads the product', async () => {
    const user = userEvent.setup()
    const api = productApi({ status: 'DRAFT' })
    server.use(
      http.put('/api/v1/admin/products/p-1/status', () =>
        problem(409, code('status-transition-not-allowed')),
      ),
    )
    await renderDetail()
    const before = api.gets

    api.product = detail({ status: 'PUBLISHED', version: 4 }) as never
    await user.click(screen.getByRole('button', { name: 'Publicar' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Este cambio de estado ya no es posible. Actualizamos los datos.',
    )
    await waitFor(() => expect(api.gets).toBeGreaterThan(before))
    expect(await screen.findByRole('button', { name: 'Retirar de la tienda' })).toBeInTheDocument()
  })

  it('shows the generic error when the change fails for another reason', async () => {
    const user = userEvent.setup()
    productApi({ status: 'DRAFT' })
    server.use(http.put('/api/v1/admin/products/p-1/status', () => problem(500)))
    await renderDetail()
    await user.click(screen.getByRole('button', { name: 'Publicar' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.',
    )
  })
})
