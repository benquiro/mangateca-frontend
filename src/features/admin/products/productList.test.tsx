import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import { adminCounters } from '@/test/admin'
import { ADMIN, problem, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

const frieren = {
  id: 'p-1',
  title: 'Frieren 11',
  volumeNumber: 11,
  type: 'MANGA',
  authors: [
    { id: 'a-1', name: 'Kanehito Yamada' },
    { id: 'a-2', name: 'Tsukasa Abe' },
  ],
  coverUrl: 'https://example.com/frieren.jpg',
  price: 10990,
  offer: { salePrice: 8990, previousPrice: 10990, endsAt: '2026-12-01T00:00:00Z' },
  publisher: { id: 'pub-1', name: 'Norma' },
  series: { id: 's-1', name: 'Frieren' },
  status: 'PUBLISHED',
  stockQuantity: 23,
  version: 3,
}
const berserk = {
  ...frieren,
  id: 'p-2',
  title: 'Berserk 41',
  volumeNumber: 41,
  authors: [{ id: 'a-3', name: 'Kentaro Miura' }],
  price: 12990,
  offer: null,
  publisher: { id: 'pub-2', name: 'Panini' },
  status: 'DRAFT',
  stockQuantity: 0,
}
const saga = {
  ...berserk,
  id: 'p-3',
  title: 'Saga',
  volumeNumber: null,
  type: 'COMIC',
  status: 'UNPUBLISHED',
  stockQuantity: 3,
}

function pageOf(content: unknown[], totalElements = content.length, number = 0) {
  return {
    content,
    page: { number, size: 25, totalElements, totalPages: Math.ceil(totalElements / 25) },
  }
}

/** `GET /admin/products` answers `reply`; the requests are kept to check the query asked. */
function productsApi(reply: (params: URLSearchParams) => unknown) {
  const requests: URLSearchParams[] = []
  server.use(
    http.get('/api/v1/admin/products', ({ request }) => {
      const params = new URL(request.url).searchParams
      requests.push(params)
      return HttpResponse.json(reply(params) as object)
    }),
    http.get('/api/v1/admin/publishers', () =>
      HttpResponse.json(
        pageOf([
          { id: 'pub-1', name: 'Norma' },
          { id: 'pub-2', name: 'Panini' },
        ]),
      ),
    ),
  )
  return requests
}

async function renderList(route = '/admin/products') {
  signedIn(ADMIN)
  adminCounters()
  const router = renderRoutes(routes, route)
  await screen.findByRole('heading', { level: 1, name: 'Productos' })
  return router
}

const last = (requests: URLSearchParams[]) => requests[requests.length - 1]

describe('A2 · Productos', () => {
  it('shows the total, the rows and what each one carries', async () => {
    productsApi(() => pageOf([frieren, berserk, saga], 1248))
    await renderList()

    expect(await screen.findByText('1.248 productos')).toBeInTheDocument()
    const rows = within(screen.getByRole('table')).getAllByRole('row').slice(1)
    expect(rows).toHaveLength(3)

    const [first, second, third] = rows
    const link = within(first).getByRole('link', { name: 'Frieren 11' })
    expect(link).toHaveAttribute('href', '/admin/products/p-1')
    expect(within(first).getByText('Kanehito Yamada, Tsukasa Abe')).toBeInTheDocument()
    expect(within(first).getByText('Manga')).toBeInTheDocument()
    expect(within(first).getByText('Norma')).toBeInTheDocument()
    // The offer shows in the price cell with the old price struck through.
    expect(within(first).getByText('$8.990')).toBeInTheDocument()
    expect(within(first).getByText('$10.990')).toHaveClass('line-through')
    expect(within(first).getByText('23')).toBeInTheDocument()
    expect(within(first).getByText('Publicado')).toBeInTheDocument()

    expect(within(second).getByText('Agotado')).toBeInTheDocument()
    expect(within(second).getByText('Borrador')).toBeInTheDocument()
    expect(within(third).getByRole('link', { name: 'Saga' })).toBeInTheDocument()
    expect(within(third).getByText('Cómic')).toBeInTheDocument()
    expect(within(third).getByText('Retirado')).toBeInTheDocument()
    // At 5 units or fewer the figure turns amber.
    expect(within(third).getByText('3')).toHaveClass('text-inline-warning')
  })

  it('offers "Nuevo producto" next to the title', async () => {
    productsApi(() => pageOf([frieren]))
    await renderList()
    expect(await screen.findByRole('link', { name: 'Nuevo producto' })).toHaveAttribute(
      'href',
      '/admin/products/new',
    )
  })

  it('sorts from the header: ascending, descending, then back to the default', async () => {
    const user = userEvent.setup()
    const requests = productsApi(() => pageOf([frieren, berserk]))
    const router = await renderList()
    await screen.findByRole('table')
    expect(requests[0].get('sort')).toBeNull()
    expect(requests[0].get('size')).toBe('25')

    await user.click(screen.getByRole('button', { name: /^Precio/ }))
    await waitFor(() => expect(last(requests).get('sort')).toBe('price,asc'))
    expect(screen.getByRole('columnheader', { name: /Precio/ })).toHaveAttribute(
      'aria-sort',
      'ascending',
    )

    await user.click(screen.getByRole('button', { name: /^Precio/ }))
    await waitFor(() => expect(last(requests).get('sort')).toBe('price,desc'))
    expect(screen.getByRole('columnheader', { name: /Precio/ })).toHaveAttribute(
      'aria-sort',
      'descending',
    )

    await user.click(screen.getByRole('button', { name: /^Precio/ }))
    await waitFor(() => expect(router.state.location.search).toBe(''))
    expect(last(requests).get('sort')).toBeNull()
    expect(screen.getByRole('columnheader', { name: /Precio/ })).not.toHaveAttribute('aria-sort')
  })

  it.each([
    ['Producto', 'title,asc'],
    ['Stock', 'stock,asc'],
    ['Estado', 'status,asc'],
  ])('sorts by "%s"', async (header, sort) => {
    const user = userEvent.setup()
    const requests = productsApi(() => pageOf([frieren]))
    await renderList()
    await screen.findByRole('table')
    await user.click(screen.getByRole('button', { name: new RegExp(`^${header}`) }))
    await waitFor(() => expect(last(requests).get('sort')).toBe(sort))
  })

  it('filters by status, text, type, publisher and offer, and starts again from page one', async () => {
    const user = userEvent.setup()
    const requests = productsApi(() => pageOf([frieren], 60))
    await renderList()
    await screen.findByRole('table')
    expect(screen.queryByRole('button', { name: 'Limpiar filtros' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Siguiente' }))
    await waitFor(() => expect(last(requests).get('page')).toBe('1'))

    await user.click(screen.getByRole('button', { name: 'Publicados' }))
    await waitFor(() => expect(last(requests).get('status')).toBe('PUBLISHED'))
    expect(last(requests).get('page')).toBeNull()
    expect(screen.getByRole('button', { name: 'Publicados' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    await user.type(screen.getByRole('searchbox', { name: 'Buscar productos' }), 'frieren')
    await waitFor(() => expect(last(requests).get('q')).toBe('frieren'))

    await user.selectOptions(screen.getByRole('combobox', { name: 'Tipo' }), 'MANGA')
    await waitFor(() => expect(last(requests).get('type')).toBe('MANGA'))

    await user.selectOptions(await screen.findByRole('combobox', { name: 'Editorial' }), 'Norma')
    await waitFor(() => expect(last(requests).get('publisherId')).toBe('pub-1'))

    await user.click(screen.getByRole('checkbox', { name: 'En oferta' }))
    await waitFor(() => expect(last(requests).get('onSale')).toBe('true'))

    expect(screen.getByText('60 resultados')).toBeInTheDocument()
  })

  it('filters by genre, author and series from the URL and clears them with the rest', async () => {
    const user = userEvent.setup()
    const requests = productsApi(() => pageOf([frieren]))
    const router = await renderList('/admin/products?genreId=g-1&authorId=a-1&seriesId=s-1')
    await screen.findByRole('table')
    expect(last(requests).get('genreId')).toBe('g-1')
    expect(last(requests).get('authorId')).toBe('a-1')
    expect(last(requests).get('seriesId')).toBe('s-1')
    expect(screen.getByText('1 resultado')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Limpiar filtros' }))
    await waitFor(() => expect(router.state.location.search).toBe(''))
    expect(last(requests).get('genreId')).toBeNull()
    expect(last(requests).get('authorId')).toBeNull()
    expect(last(requests).get('seriesId')).toBeNull()
  })

  it('clears every filter at once and hides the button when none is set', async () => {
    const user = userEvent.setup()
    const requests = productsApi(() => pageOf([frieren]))
    const router = await renderList(
      '/admin/products?status=DRAFT&type=COMIC&onSale=true&sort=stock,desc',
    )
    await screen.findByRole('table')
    expect(last(requests).get('status')).toBe('DRAFT')

    await user.click(screen.getByRole('button', { name: 'Limpiar filtros' }))
    await waitFor(() => expect(router.state.location.search).toBe('?sort=stock%2Cdesc'))
    expect(last(requests).get('status')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Limpiar filtros' })).not.toBeInTheDocument()
    await waitFor(() =>
      expect(screen.getByRole('heading', { level: 1, name: 'Productos' })).toHaveFocus(),
    )
  })

  it('pages 25 at a time with "Anterior" and "Siguiente"', async () => {
    const user = userEvent.setup()
    const requests = productsApi((params) => pageOf([frieren], 60, Number(params.get('page') ?? 0)))
    await renderList()
    expect(await screen.findByText('1–25 de 60')).toBeInTheDocument()
    expect(screen.getByText('Página 1 de 3')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'Siguiente' }))
    expect(await screen.findByText('26–50 de 60')).toBeInTheDocument()
    expect(last(requests).get('page')).toBe('1')
    expect(screen.getByText('Página 2 de 3')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Anterior' }))
    expect(await screen.findByText('1–25 de 60')).toBeInTheDocument()
  })

  it('says so when there are no products, and offers the first one', async () => {
    productsApi(() => pageOf([], 0))
    await renderList()
    expect(await screen.findByText('Aún no hay productos')).toBeInTheDocument()
    expect(
      screen.getByText('Crea el primero. Queda como borrador hasta que lo publiques.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Nuevo producto' })).toHaveAttribute(
      'href',
      '/admin/products/new',
    )
  })

  it('says so when the filters match nothing and clears them', async () => {
    const user = userEvent.setup()
    const requests = productsApi((params) => (params.has('q') ? pageOf([], 0) : pageOf([frieren])))
    const router = await renderList('/admin/products?q=zzz')
    expect(await screen.findByText('Ningún producto coincide')).toBeInTheDocument()
    expect(screen.getByText('Prueba con otras palabras o quita algún filtro.')).toBeInTheDocument()

    const buttons = screen.getAllByRole('button', { name: 'Limpiar filtros' })
    await user.click(buttons[buttons.length - 1])
    await waitFor(() => expect(router.state.location.search).toBe(''))
    expect(await screen.findByRole('table')).toBeInTheDocument()
    expect(last(requests).has('q')).toBe(false)
  })

  it('shows a loading state and then an error with "Reintentar"', async () => {
    const user = userEvent.setup()
    let fail = true
    productsApi(() => pageOf([frieren]))
    server.use(
      http.get('/api/v1/admin/products', () =>
        fail ? problem(500) : HttpResponse.json(pageOf([frieren])),
      ),
    )
    await renderList()
    const retry = await screen.findByRole('button', { name: 'Reintentar' })
    expect(screen.getByRole('alert')).toBeInTheDocument()

    fail = false
    await user.click(retry)
    expect(await screen.findByRole('table')).toBeInTheDocument()
  })
})
