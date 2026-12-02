import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import type {
  PageResponseProductSummaryResponse,
  ProductSummaryResponse,
  SeriesResponse,
} from '@/shared/api/generated/model'
import { problem, renderRoutes, visitor } from '@/test/render'
import { server } from '@/test/server'

import { letterOf, seriesMeta, shortDate } from './series'

const series = (overrides: Partial<SeriesResponse> = {}): SeriesResponse => ({
  id: 's-1',
  name: 'Berserk',
  description: 'Guts, un mercenario solitario.',
  type: 'MANGA',
  genres: [{ id: 'g-1', name: 'Seinen' }],
  authors: [{ id: 'a-1', name: 'Kentaro Miura' }],
  publisher: { id: 'pu-1', name: 'Panini' },
  volumeCount: 41,
  coverUrl: 'https://img.example/berserk.jpg',
  nextVolume: { volumeNumber: 42, publicationDate: '2026-12-12', productId: 'p-42' },
  ...overrides,
})

const seriesPage = (content: SeriesResponse[]) => ({
  content,
  page: { number: 0, size: 100, totalElements: content.length, totalPages: 1 },
})

const product = (n: number, overrides: Partial<ProductSummaryResponse> = {}) => ({
  id: `p-${n}`,
  title: `Berserk ${n}`,
  type: 'MANGA' as const,
  price: 8990,
  available: true,
  coverUrl: `https://img.example/p-${n}.jpg`,
  authors: [{ id: 'a-1', name: 'Kentaro Miura' }],
  offer: null,
  ...overrides,
})

const productPage = (
  content: ProductSummaryResponse[],
  totalElements = content.length,
  number = 0,
  size = 18,
): PageResponseProductSummaryResponse => ({
  content,
  page: { number, size, totalElements, totalPages: Math.max(1, Math.ceil(totalElements / size)) },
})

let requests: URLSearchParams[]
const open = (url: string) => renderRoutes(routes, url)

beforeEach(() => {
  requests = []
  visitor()
})

describe('series helpers', () => {
  it('groups by first letter, ignoring accents; digits and symbols go in "#"', () => {
    expect(letterOf('Astérix')).toBe('A')
    expect(letterOf('Ésta')).toBe('E')
    expect(letterOf('Ñandú')).toBe('Ñ')
    expect(letterOf('20th Century Boys')).toBe('#')
    expect(letterOf('¡Hola!')).toBe('#')
  })

  it('names the unit by type and handles a missing type', () => {
    expect(seriesMeta({ type: 'MANGA', volumeCount: 41 })).toBe('Manga · 41 tomos')
    expect(seriesMeta({ type: 'COMIC', volumeCount: 1 })).toBe('Cómic · 1 volumen')
    expect(seriesMeta({ type: 'LIBRO', volumeCount: 7 })).toBe('Libro · 7 libros')
    expect(seriesMeta({ type: null, volumeCount: 3 })).toBe('3 tomos')
  })

  it('writes a short date without moving the day', () => {
    expect(shortDate('2026-12-12')).toBe('12 de dic.')
  })
})

describe('series index', () => {
  beforeEach(() => {
    server.use(
      http.get('/api/v1/series', ({ request }) => {
        requests.push(new URL(request.url).searchParams)
        return HttpResponse.json(
          seriesPage([
            series({ id: 's-a', name: 'Astérix', type: 'COMIC', volumeCount: 39 }),
            series({ id: 's-b', name: 'Berserk' }),
            series({ id: 's-n', name: '20th Century Boys', type: null, coverUrl: null }),
          ]),
        )
      }),
    )
  })

  it('groups the series by letter and greys out empty letters', async () => {
    open('/series')
    expect(await screen.findByRole('heading', { level: 2, name: 'A' })).toBeVisible()
    expect(screen.getByRole('heading', { level: 2, name: 'B' })).toBeVisible()
    expect(screen.getByRole('heading', { level: 2, name: '#' })).toBeVisible()
    expect(screen.getByText('3 series')).toBeVisible()

    const az = screen.getByRole('navigation', { name: 'Índice alfabético' })
    expect(within(az).getByText('A')).toHaveAttribute('href', '#letra-A')
    expect(within(az).getByText('C')).toHaveAttribute('aria-disabled', 'true')
    expect(within(az).getByText('Ñ')).toBeInTheDocument()

    expect(screen.getByRole('link', { name: /Astérix/ })).toHaveAttribute('href', '/series/s-a')
    expect(screen.getByText('Cómic · 39 volúmenes')).toBeVisible()
    // Without type and cover, the card still reads: no "undefined", no empty label.
    expect(screen.getByText('41 tomos')).toBeVisible()
  })

  it('the type pills ask the API again', async () => {
    open('/series')
    await screen.findByRole('heading', { level: 2, name: 'A' })
    await userEvent.click(screen.getByRole('button', { name: 'Manga' }))
    await waitFor(() => expect(requests.at(-1)?.get('type')).toBe('MANGA'))
    expect(screen.getByRole('button', { name: 'Manga' })).toHaveAttribute('aria-pressed', 'true')
  })
})

describe('series page', () => {
  function mockSeries(data: SeriesResponse, volumes = 20) {
    server.use(
      http.get('/api/v1/series/:id', () => HttpResponse.json(data)),
      http.get('/api/v1/series/:id/volumes', ({ request }) => {
        const params = new URL(request.url).searchParams
        requests.push(params)
        const size = Number(params.get('size'))
        const pageNumber = Number(params.get('page') ?? 0)
        const desc = params.get('sort') === 'volumeNumber,desc'
        const all = Array.from({ length: volumes }, (_, i) => product(desc ? volumes - i : i + 1))
        return HttpResponse.json(
          productPage(
            all.slice(pageNumber * size, (pageNumber + 1) * size),
            volumes,
            pageNumber,
            size,
          ),
        )
      }),
      http.get('/api/v1/users/me/wishlist-product-ids', () =>
        HttpResponse.json({ productIds: [] }),
      ),
    )
  }

  it('draws the announced volume after the last one, with its date and "Avisarme"', async () => {
    mockSeries(series(), 3)
    open('/series/s-1')

    const card = (await screen.findByRole('heading', { level: 3, name: 'Tomo 42' })).closest('li')!
    expect(within(card).getByText('Próximamente')).toBeVisible()
    expect(within(card).getByText('Sale el 12 de dic.')).toBeVisible()
    expect(within(card).getByRole('link', { name: /Tomo 42/ })).toHaveAttribute(
      'href',
      '/products/p-42',
    )
    expect(within(card).getByRole('button', { name: /Avisarme/ })).toBeVisible()
    const cards = screen.getAllByRole('heading', { level: 3 })
    expect(cards.at(-1)).toHaveTextContent('Tomo 42')
  })

  it('"Solo disponibles" hides the announced volume, and a series without one draws none', async () => {
    mockSeries(series(), 3)
    open('/series/s-1')
    await screen.findByRole('heading', { level: 3, name: 'Tomo 42' })

    await userEvent.click(screen.getByRole('switch', { name: 'Solo disponibles' }))
    await waitFor(() =>
      expect(screen.queryByRole('heading', { level: 3, name: 'Tomo 42' })).toBeNull(),
    )
  })

  it('without the id of the announced volume only the date in the header remains', async () => {
    mockSeries(series({ nextVolume: { volumeNumber: 42, publicationDate: '2026-12-12' } }), 3)
    open('/series/s-1')

    expect(await screen.findByText('Tomo 42, el 12 de dic.')).toBeVisible()
    await screen.findByRole('heading', { level: 3, name: 'Berserk 1' })
    expect(screen.queryByRole('heading', { level: 3, name: 'Tomo 42' })).toBeNull()
  })

  it('shows the header, facts and the volumes without the author line', async () => {
    mockSeries(series())
    open('/series/s-1')

    expect(await screen.findByRole('heading', { level: 1, name: 'Berserk' })).toBeVisible()
    expect(screen.getByText('Manga · Seinen')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Kentaro Miura' })).toHaveAttribute(
      'href',
      '/authors/a-1',
    )
    expect(screen.getByRole('link', { name: 'Panini' })).toHaveAttribute('href', '/publishers/pu-1')
    expect(screen.getByText('41 tomos')).toBeVisible()
    expect(screen.getByText('Tomo 42, el 12 de dic.')).toBeVisible()
    expect(await screen.findByRole('link', { name: 'Empezar por el tomo 1' })).toHaveAttribute(
      'href',
      '/products/p-1',
    )
    expect(screen.getByRole('link', { name: 'Ver el último tomo' })).toHaveAttribute(
      'href',
      '/products/p-20',
    )
    expect(await screen.findByRole('heading', { level: 3, name: 'Berserk 1' })).toBeVisible()
    const volumes = screen.getByRole('heading', { level: 2, name: 'Tomos' }).closest('section')!
    expect(within(volumes).queryByText('Kentaro Miura')).not.toBeInTheDocument()
  })

  it('hides what comes null: type, publisher and next volume', async () => {
    mockSeries(
      series({ type: null, publisher: null, nextVolume: null, genres: [], coverUrl: null }),
    )
    open('/series/s-1')
    expect(await screen.findByRole('heading', { level: 1, name: 'Berserk' })).toBeVisible()
    expect(screen.queryByText('Próximo')).not.toBeInTheDocument()
    expect(screen.queryByText(/Edición de/)).not.toBeInTheDocument()
    expect(screen.queryByText(/undefined|null/)).not.toBeInTheDocument()
  })

  it('"Solo disponibles" sends available=true and the order flips the sort', async () => {
    mockSeries(series())
    open('/series/s-1')
    await screen.findByRole('heading', { level: 3, name: 'Berserk 1' })
    const grid = () => requests.filter((r) => r.get('size') === '18')

    await userEvent.click(screen.getByRole('switch', { name: 'Solo disponibles' }))
    await waitFor(() => expect(grid().at(-1)?.get('available')).toBe('true'))

    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: 'Orden' }),
      'volumeNumber,desc',
    )
    await waitFor(() => expect(grid().at(-1)?.get('sort')).toBe('volumeNumber,desc'))
    expect(await screen.findByRole('heading', { level: 3, name: 'Berserk 20' })).toBeVisible()
  })

  it('"Ver N tomos más" adds the next page and moves the focus to the first new one', async () => {
    mockSeries(series(), 20)
    open('/series/s-1')
    await userEvent.click(await screen.findByRole('button', { name: 'Ver 2 tomos más' }))
    expect(await screen.findByRole('heading', { level: 3, name: 'Berserk 19' })).toBeVisible()
    await waitFor(() =>
      expect(document.activeElement).toBe(
        screen.getByRole('heading', { name: 'Berserk 19' }).closest('a'),
      ),
    )
    expect(screen.queryByRole('button', { name: /más$/ })).not.toBeInTheDocument()
  })

  it('without volumes says so', async () => {
    mockSeries(series({ nextVolume: null }), 0)
    open('/series/s-1')
    expect(await screen.findByText('No hay tomos disponibles en este momento.')).toBeVisible()
  })

  it('with only an announced volume the grid shows just its card', async () => {
    mockSeries(series(), 0)
    open('/series/s-1')
    expect(await screen.findByRole('heading', { level: 3, name: 'Tomo 42' })).toBeVisible()
    expect(screen.queryByText('No hay tomos disponibles en este momento.')).toBeNull()
  })

  it('an unknown series is the 404 page', async () => {
    server.use(http.get('/api/v1/series/:id', () => problem(404, { code: 'series-not-found' })))
    open('/series/nope')
    expect(
      await screen.findByRole('heading', { level: 1, name: /no existe|no encontramos/i }),
    ).toBeVisible()
  })
})

describe('author and publisher pages', () => {
  beforeEach(() => {
    server.use(
      http.get('/api/v1/authors/:id', () =>
        HttpResponse.json({
          id: 'a-1',
          name: 'Neil Gaiman',
          biography: 'Escritor británico.',
          imageUrl: null,
          publishedTitleCount: 30,
        }),
      ),
      http.get('/api/v1/publishers/:id', () =>
        HttpResponse.json({
          id: 'pu-1',
          name: 'Planeta',
          description: 'Editorial española.',
          imageUrl: 'https://img.example/planeta.png',
          publishedTitleCount: 2,
        }),
      ),
      http.get('/api/v1/series', () =>
        HttpResponse.json({
          content: Array.from({ length: 7 }, (_, i) =>
            series({ id: `s-${i}`, name: `Serie ${i}` }),
          ),
          page: { number: 0, size: 100, totalElements: 7, totalPages: 1 },
        }),
      ),
      http.get('/api/v1/products', ({ request }) => {
        const params = new URL(request.url).searchParams
        requests.push(params)
        if (params.get('size') === '1') {
          const has = params.get('type') !== 'MANGA'
          return HttpResponse.json(productPage(has ? [product(1)] : [], has ? 5 : 0, 0, 1))
        }
        const pageNumber = Number(params.get('page') ?? 0)
        return HttpResponse.json(productPage([product(pageNumber + 1)], 30, pageNumber, 24))
      }),
    )
  })

  it('author: initials, bio, series up to 6 with "Ver las 7", only its types and no author line', async () => {
    open('/authors/a-1')
    expect(await screen.findByRole('heading', { level: 1, name: 'Neil Gaiman' })).toBeVisible()
    expect(screen.getByText('Autor')).toBeVisible()
    expect(screen.getByRole('img', { name: 'Foto de Neil Gaiman' })).toHaveTextContent('NG')
    expect(screen.getByText('Escritor británico.')).toBeVisible()

    const seriesSection = (
      await screen.findByRole('heading', { level: 2, name: 'Series' })
    ).closest('section')!
    expect(within(seriesSection).getAllByRole('listitem')).toHaveLength(6)
    expect(within(seriesSection).getByRole('link', { name: 'Ver las 7' })).toBeVisible()

    expect(await screen.findByRole('button', { name: 'Cómics' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Libros' })).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Manga' })).not.toBeInTheDocument()
    expect(await screen.findByText('30 títulos')).toBeVisible()
    expect(requests.some((r) => r.get('authorId') === 'a-1' && r.get('size') === '24')).toBe(true)
    expect(screen.queryByRole('option', { name: 'Relevancia' })).not.toBeInTheDocument()

    const works = screen
      .getByRole('heading', { level: 2, name: 'Todos los títulos' })
      .closest('section')!
    await within(works).findByRole('heading', { level: 3, name: 'Berserk 1' })
    expect(within(works).queryByText('Kentaro Miura')).not.toBeInTheDocument()
  })

  it('changing page focuses "Todos los títulos"', async () => {
    open('/authors/a-1')
    await userEvent.click(await screen.findByRole('button', { name: 'Página 2' }))
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Todos los títulos' })).toHaveFocus(),
    )
    expect(await screen.findByRole('heading', { level: 3, name: 'Berserk 2' })).toBeVisible()
  })

  it('publisher: logo, description and its catalog by publisherId', async () => {
    open('/publishers/pu-1')
    expect(await screen.findByRole('heading', { level: 1, name: 'Planeta' })).toBeVisible()
    expect(screen.getByText('Editorial')).toBeVisible()
    expect(screen.getByRole('img', { name: 'Logo de Planeta' })).toHaveAttribute(
      'src',
      'https://img.example/planeta.png',
    )
    await screen.findByText('30 títulos')
    expect(requests.some((r) => r.get('publisherId') === 'pu-1' && r.get('size') === '24')).toBe(
      true,
    )
  })
})
