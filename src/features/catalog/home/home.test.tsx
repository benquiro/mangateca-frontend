import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import type {
  CollectionResponse,
  ProductFacetsResponse,
  ProductSummaryResponse,
} from '@/shared/api/generated/model'
import { problem, renderRoutes, visitor } from '@/test/render'
import { server } from '@/test/server'

import { isoDay } from '../listing'

const product = (id: string, title: string, extra: Partial<ProductSummaryResponse> = {}) =>
  ({
    id,
    title,
    type: 'MANGA',
    price: 8990,
    available: true,
    coverUrl: `https://img.example/${id}.jpg`,
    authors: [{ id: 'a-1', name: 'Autor Uno' }],
    offer: null,
    ...extra,
  }) satisfies ProductSummaryResponse

const page = (content: ProductSummaryResponse[]) => ({
  content,
  page: { number: 0, size: content.length, totalElements: content.length, totalPages: 1 },
})

const COLLECTOR: CollectionResponse = {
  slug: 'coleccionismo',
  title: 'Ediciones de coleccionista',
  description: 'Absolute, deluxe y kanzenban, con tapa dura.',
  position: 1,
  products: [product('c-1', 'Watchmen Absolute'), product('c-2', 'Sandman Deluxe')],
}

const FACETS: ProductFacetsResponse = {
  total: 7000,
  genres: [
    { id: 'g-1', name: 'Fantasía', count: 2140 },
    { id: 'g-2', name: 'Shōnen', count: 1 },
  ],
}

/** The query of every `GET /products` the home made, newest last. */
let productRequests: URLSearchParams[]
let facetRequests: URLSearchParams[]

/** Products by `sort`, as the real API would answer each row of the home. */
function answerProducts(bySort: Record<string, ProductSummaryResponse[] | Response>) {
  server.use(
    http.get('/api/v1/products', ({ request }) => {
      const query = new URL(request.url).searchParams
      productRequests.push(query)
      const key = query.get('onSale')
        ? 'onSale'
        : query.get('publishedFrom')
          ? 'upcoming'
          : (query.get('sort') ?? '')
      const answer = bySort[key] ?? []
      return answer instanceof Response ? answer : HttpResponse.json(page(answer))
    }),
  )
}

beforeEach(() => {
  productRequests = []
  facetRequests = []
  localStorage.clear()
  visitor()
  server.use(
    http.get('/api/v1/genres', () => HttpResponse.json({ content: [] })),
    http.get('/api/v1/product-facets', ({ request }) => {
      const query = new URL(request.url).searchParams
      facetRequests.push(query)
      const type = query.get('type')
      return HttpResponse.json(
        type ? { total: { MANGA: 3200, COMIC: 1400, LIBRO: 2600 }[type] } : FACETS,
      )
    }),
    http.get('/api/v1/collections', () =>
      HttpResponse.json({
        content: [
          { slug: 'tercera', title: 'Tercera', position: 3 },
          { slug: 'primera', title: 'Primera', description: 'La primera.', position: 1 },
          { slug: 'segunda', title: 'Segunda', position: 2 },
        ],
      }),
    ),
    http.get('/api/v1/collections/:slug', ({ params }) =>
      params.slug === 'coleccionismo'
        ? HttpResponse.json(COLLECTOR)
        : HttpResponse.json({ slug: params.slug, title: params.slug, products: [] }),
    ),
  )
  answerProducts({
    'createdAt,desc': [product('n-1', 'One Piece, Vol. 107')],
    bestSelling: [product('t-1', 'Frieren, Vol. 11'), product('t-2', 'Watchmen')],
    upcoming: [product('u-1', 'Kaiju No. 8, Vol. 14')],
  })
})

const open = () => renderRoutes(routes, '/')
const section = (name: string | RegExp) => screen.findByRole('heading', { level: 2, name })

describe('home page', () => {
  it('asks each section for its own query', async () => {
    open()

    expect(await section('Novedades de la semana')).toBeVisible()
    expect(await section('Los 10 más vendidos')).toBeVisible()
    expect(await section('Lanzamientos de las próximas semanas')).toBeVisible()
    expect(await section('Encuentra tu género')).toBeVisible()

    const sent = productRequests.map((query) => Object.fromEntries(query))
    // Only titles already out: an upcoming release belongs in its own section, not in "Novedades".
    expect(sent).toContainEqual(
      expect.objectContaining({
        sort: 'createdAt,desc',
        size: '10',
        publishedTo: isoDay(new Date()),
      }),
    )
    expect(sent).toContainEqual(expect.objectContaining({ sort: 'bestSelling', size: '10' }))
    expect(sent).toContainEqual(
      expect.objectContaining({
        publishedFrom: isoDay(new Date()),
        sort: 'publicationDate,asc',
        size: '4',
      }),
    )
  })

  it('counts the titles of each type and of each genre from the facets', async () => {
    open()

    const types = within(await screen.findByRole('region', { name: 'Comprar por tipo' }))
    expect(await types.findByRole('link', { name: /Manga.*3\.200 títulos/ })).toHaveAttribute(
      'href',
      '/manga',
    )
    expect(types.getByRole('link', { name: /Cómics.*1\.400 títulos/ })).toHaveAttribute(
      'href',
      '/comics',
    )
    expect(types.getByRole('link', { name: /Libros.*2\.600 títulos/ })).toHaveAttribute(
      'href',
      '/books',
    )
    expect(facetRequests.map((query) => query.get('type'))).toEqual(
      expect.arrayContaining(['MANGA', 'COMIC', 'LIBRO']),
    )

    expect(await screen.findByRole('link', { name: /Fantasía.*2\.140 títulos/ })).toHaveAttribute(
      'href',
      '/catalog?genreId=g-1',
    )
    expect(screen.getByRole('link', { name: /Shōnen.*1 título$/ })).toBeVisible()
  })

  it('fans out the covers of the best sellers of each type and genre on their tiles', async () => {
    open()

    await screen.findByRole('link', { name: /Fantasía/ })
    await waitFor(() => {
      const sent = productRequests.map((query) => Object.fromEntries(query))
      for (const filter of [
        { type: 'MANGA' },
        { type: 'COMIC' },
        { type: 'LIBRO' },
        { genreId: 'g-1' },
      ]) {
        expect(sent).toContainEqual(
          expect.objectContaining({ ...filter, sort: 'bestSelling', size: '3' }),
        )
      }
    })
  })

  it('shows the type tile with its count as the call to action', async () => {
    open()

    const types = within(await screen.findByRole('region', { name: 'Comprar por tipo' }))
    expect(await types.findByText('Ver 3.200 títulos')).toBeVisible()
  })

  it("shows the main block's covers from the collection", async () => {
    server.use(
      http.get('/api/v1/collections/primera', () =>
        HttpResponse.json({
          slug: 'primera',
          title: 'Primera',
          products: [product('h-1', 'Uno'), product('h-2', 'Dos'), product('h-3', 'Tres')],
        }),
      ),
    )
    open()

    const hero = await screen.findByRole('region', { name: 'Destacados' })
    await waitFor(() => expect(hero.querySelectorAll('img')).toHaveLength(3))
  })

  it("shows the main block's next collection after the fade", async () => {
    const user = userEvent.setup()
    open()
    const hero = within(await screen.findByRole('region', { name: 'Destacados' }))
    await hero.findByRole('heading', { level: 2, name: 'Primera' })

    await user.click(hero.getByRole('button', { name: 'Destacado siguiente' }))
    await user.click(hero.getByRole('button', { name: 'Destacado siguiente' }))

    // Two quick clicks count from where the first one was going: Primera → Segunda → Tercera.
    expect(await hero.findByRole('heading', { level: 2, name: 'Tercera' })).toBeVisible()
  })

  it('shows the first collections by position in the main block, one at a time', async () => {
    const user = userEvent.setup()
    open()

    const hero = within(await screen.findByRole('region', { name: 'Destacados' }))
    expect(await hero.findByRole('heading', { level: 2, name: 'Primera' })).toBeVisible()
    expect(hero.getByRole('link', { name: 'Ver la colección' })).toHaveAttribute(
      'href',
      '/collections/primera',
    )
    const dots = within(hero.getByRole('group', { name: 'Elegir destacado' })).getAllByRole(
      'button',
    )
    expect(dots.map((dot) => dot.getAttribute('aria-label'))).toEqual([
      'Destacado 1: Primera',
      'Destacado 2: Segunda',
      'Destacado 3: Tercera',
    ])

    await user.click(hero.getByRole('button', { name: 'Destacado siguiente' }))
    expect(await hero.findByRole('heading', { level: 2, name: 'Segunda' })).toBeVisible()
    await user.click(hero.getByRole('button', { name: 'Destacado anterior' }))
    await user.click(hero.getByRole('button', { name: 'Destacado anterior' }))
    expect(await hero.findByRole('heading', { level: 2, name: 'Tercera' })).toBeVisible()
  })

  it('does not advance the main block by itself', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    try {
      open()
      const hero = within(await screen.findByRole('region', { name: 'Destacados' }))
      expect(await hero.findByRole('heading', { level: 2, name: 'Primera' })).toBeVisible()
      await vi.advanceTimersByTimeAsync(60_000)
      expect(hero.getByRole('heading', { level: 2, name: 'Primera' })).toBeVisible()
    } finally {
      vi.useRealTimers()
    }
  })

  it('filters the new releases by type', async () => {
    const user = userEvent.setup()
    open()

    const row = await screen.findByRole('region', { name: 'Novedades de la semana' })
    expect(await within(row).findByText('One Piece, Vol. 107')).toBeVisible()
    const chips = within(screen.getByRole('group', { name: 'Filtrar por tipo' }))
    expect(chips.getByRole('button', { name: 'Todo' })).toHaveAttribute('aria-pressed', 'true')

    await user.click(screen.getByRole('button', { name: 'Cómics' }))

    await waitFor(() =>
      expect(productRequests.some((query) => query.get('type') === 'COMIC')).toBe(true),
    )
    expect(screen.getByRole('button', { name: 'Cómics' })).toHaveAttribute('aria-pressed', 'true')
    expect(productRequests.at(-1)?.get('sort')).toBe('createdAt,desc')
    // The slides sit straight in the list: no wrapper between the `<ul>` and its `<li>`s.
    const list = within(row).getByRole('list')
    expect(Array.from(list.children).every((child) => child.tagName === 'LI')).toBe(true)
  })

  it('numbers the top ten and links each cover to its product', async () => {
    open()

    const row = await screen.findByRole('region', { name: 'Los 10 más vendidos' })
    expect(
      await within(row).findByRole('link', { name: 'Número 1: Frieren, Vol. 11' }),
    ).toHaveAttribute('href', '/products/t-1')
    expect(within(row).getByRole('link', { name: 'Número 2: Watchmen' })).toBeVisible()
  })

  it('promotes the collector collection and the restock alerts', async () => {
    open()

    const promos = within(await screen.findByRole('region', { name: 'Promociones' }))
    expect(await promos.findByRole('link', { name: /Ediciones de coleccionista/ })).toHaveAttribute(
      'href',
      '/collections/coleccionismo',
    )
    expect(promos.getByRole('link', { name: 'Elegir mis correos' })).toHaveAttribute(
      'href',
      '/account/profile',
    )
    // The same collection also fills a row of cards, in the collection's own order.
    const row = await screen.findByRole('region', { name: 'Ediciones de coleccionista' })
    expect(
      within(row)
        .getAllByRole('heading', { level: 3 })
        .map((heading) => heading.textContent),
    ).toEqual(['Watchmen Absolute', 'Sandman Deluxe'])
  })

  it('offers "Avisarme" on every upcoming title and links to the calendar', async () => {
    open()

    const upcoming = await screen.findByRole('list', { name: 'Próximos lanzamientos' })
    expect(
      await within(upcoming).findByRole('button', {
        name: 'Avisarme cuando Kaiju No. 8, Vol. 14 vuelva a estar disponible',
      }),
    ).toBeVisible()
    expect(screen.getByRole('link', { name: 'Ver calendario' })).toHaveAttribute(
      'href',
      '/upcoming',
    )
  })

  it('shows only the sections of the design, in its order', async () => {
    open()

    await section('Los 10 más vendidos')
    await section('Lanzamientos de las próximas semanas')
    const titles = screen
      .getAllByRole('heading', { level: 2 })
      .map((heading) => heading.textContent)
    expect(titles).toEqual([
      'Primera',
      'Manga',
      'Cómics',
      'Libros',
      'Novedades de la semana',
      'Los 10 más vendidos',
      'Ediciones de coleccionista',
      '¿Se agotó lo que buscabas? Te avisamos en cuanto vuelva',
      'Encuentra tu género',
      'Ediciones de coleccionista',
      'Lanzamientos de las próximas semanas',
      'Las novedades, cada viernes en tu correo',
    ])
    // Offers, top rated and recently viewed are not on the home (they live in their own pages).
    expect(
      productRequests.some((query) => query.get('onSale') || query.get('sort') === 'rating'),
    ).toBe(false)
  })

  it('tints each type tile and gives the genres the prototype sequence', async () => {
    open()

    const types = within(await screen.findByRole('region', { name: 'Comprar por tipo' }))
    const tint = (name: RegExp) => types.getByRole('link', { name }).getAttribute('style')
    expect(tint(/^Manga/)).toContain('--tint-red')
    expect(tint(/^Cómics/)).toContain('--tint-indigo')
    expect(tint(/^Libros/)).toContain('--tint-sand')
    expect((await screen.findByRole('link', { name: /Fantasía/ })).getAttribute('style')).toContain(
      '--tint-teal',
    )
    expect(screen.getByRole('link', { name: /^Shōnen/ }).getAttribute('style')).toContain(
      '--tint-indigo',
    )
  })

  it('confirms the newsletter subscription', async () => {
    const user = userEvent.setup()
    let body: unknown
    server.use(
      http.post('/api/v1/newsletter-subscriptions', async ({ request }) => {
        body = await request.json()
        return new HttpResponse(null, { status: 202 })
      }),
    )
    open()

    await user.type(await screen.findByLabelText('Correo electrónico'), 'camila@ejemplo.cl')
    await user.click(screen.getByRole('button', { name: 'Suscribirme' }))

    const block = within(
      screen.getByRole('region', { name: 'Las novedades, cada viernes en tu correo' }),
    )
    expect(await block.findByRole('status')).toHaveTextContent('Revisa tu correo.')
    expect(body).toEqual({ email: 'camila@ejemplo.cl' })
  })
})

describe('home page when a section fails or is empty', () => {
  it('hides a failing row and keeps the rest of the page', async () => {
    answerProducts({
      'createdAt,desc': problem(500),
      bestSelling: [product('t-1', 'Frieren, Vol. 11')],
    })
    open()

    expect(await section('Los 10 más vendidos')).toBeVisible()
    await waitFor(() => expect(productRequests.length).toBeGreaterThanOrEqual(3))
    expect(screen.queryByRole('heading', { name: 'Novedades de la semana' })).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.getByRole('region', { name: 'Comprar por tipo' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Suscribirme' })).toBeVisible()
  })

  it('hides the main block, the genres and the collector promotion when their queries fail', async () => {
    server.use(
      http.get('/api/v1/collections', () => problem(500)),
      http.get('/api/v1/collections/coleccionismo', () => problem(404)),
      http.get('/api/v1/product-facets', () => problem(500)),
    )
    open()

    expect(await section('Los 10 más vendidos')).toBeVisible()
    await waitFor(() => expect(screen.queryByLabelText(/cargando/i)).toBeNull())
    expect(screen.queryByRole('region', { name: 'Destacados' })).toBeNull()
    expect(screen.queryByRole('heading', { name: 'Encuentra tu género' })).toBeNull()
    expect(screen.queryByRole('heading', { name: 'Ediciones de coleccionista' })).toBeNull()
    // The restock card and the type tiles do not depend on those queries.
    expect(await screen.findByRole('link', { name: 'Elegir mis correos' })).toBeVisible()
    const types = within(screen.getByRole('region', { name: 'Comprar por tipo' }))
    expect(
      types.getByRole('link', {
        name: 'Manga Shōnen, seinen, shōjo y ediciones kanzenban Ver manga',
      }),
    ).toHaveAttribute('href', '/manga')
  })

  it('hides the main block when there are no collections', async () => {
    server.use(http.get('/api/v1/collections', () => HttpResponse.json({ content: [] })))
    open()

    expect(await section('Los 10 más vendidos')).toBeVisible()
    expect(screen.queryByRole('region', { name: 'Destacados' })).toBeNull()
  })
})
