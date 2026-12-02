import {
  parseFilters,
  publishedFrom,
  sortOptionsFor,
  toApiParams,
  withoutFilters,
  withPatch,
  type ListingPreset,
} from './listing'

const CATALOG: ListingPreset = { defaultSort: 'relevance' }
const UPCOMING: ListingPreset = { fixed: { upcoming: true }, defaultSort: 'publicationDate,asc' }
const url = (query: string) => new URLSearchParams(query)

describe('parseFilters', () => {
  it('reads every filter of the URL; the page counts from 1', () => {
    const filters = parseFilters(
      url(
        'type=COMIC&genreId=g1&authorId=a1&publisherId=p1&seriesId=s1&minPrice=5000&maxPrice=9000&available=true&onSale=true&published=year&sort=price,asc&page=3',
      ),
      CATALOG,
    )
    expect(filters).toEqual({
      type: ['COMIC'],
      genreId: ['g1'],
      authorId: ['a1'],
      publisherId: ['p1'],
      seriesId: ['s1'],
      minPrice: 5000,
      maxPrice: 9000,
      available: true,
      onSale: true,
      published: 'year',
      sort: 'price,asc',
      page: 3,
    })
  })

  it('ignores what does not parse instead of breaking', () => {
    const filters = parseFilters(
      url('type=TOY&minPrice=abc&maxPrice=-4&published=decade&sort=hax&page=0&available=yes'),
      CATALOG,
    )
    expect(filters).toMatchObject({
      type: [],
      minPrice: undefined,
      maxPrice: undefined,
      published: undefined,
      sort: 'relevance',
      page: 1,
      available: false,
    })
  })

  it('reads repeated and comma separated values, without blanks or repeats, up to 20', () => {
    const filters = parseFilters(
      url('genreId=g1&genreId=g2,g3&genreId=g1&genreId= &type=MANGA,TOY,COMIC'),
      CATALOG,
    )
    expect(filters.genreId).toEqual(['g1', 'g2', 'g3'])
    expect(filters.type).toEqual(['MANGA', 'COMIC'])
    const many = Array.from({ length: 30 }, (_, i) => `a${i}`).join(',')
    expect(parseFilters(url(`authorId=${many}`), CATALOG).authorId).toHaveLength(20)
  })

  it('caps the page at what the API accepts', () => {
    expect(parseFilters(url('page=99999'), CATALOG).page).toBe(501)
  })
})

describe('toApiParams', () => {
  it('sends the page from 0 and 24 results', () => {
    const params = toApiParams(parseFilters(url('page=2'), CATALOG), CATALOG)
    expect(params).toMatchObject({ page: 1, size: 24, sort: 'relevance' })
  })

  it('turns "published since" into a date relative to today', () => {
    const today = new Date(2026, 10, 17)
    expect(publishedFrom('month', today)).toBe('2026-10-17')
    expect(publishedFrom('quarter', today)).toBe('2026-08-17')
    expect(publishedFrom('year', today)).toBe('2026-01-01')
    const params = toApiParams(parseFilters(url('published=month'), CATALOG), CATALOG, today)
    expect(params.publishedFrom).toBe('2026-10-17')
  })

  it('upcoming fixes publishedFrom to today and sorts by date ascending', () => {
    const today = new Date(2026, 10, 17)
    const params = toApiParams(parseFilters(url('published=year'), UPCOMING), UPCOMING, today)
    expect(params.publishedFrom).toBe('2026-11-17')
    expect(params.sort).toBe('publicationDate,asc')
  })

  it('a fixed type or search text wins over the URL', () => {
    const preset: ListingPreset = {
      fixed: { type: 'MANGA', q: 'naruto' },
      defaultSort: 'relevance',
    }
    const params = toApiParams(parseFilters(url('type=LIBRO&q=otro'), preset), preset)
    expect(params).toMatchObject({ type: ['MANGA'], q: 'naruto' })
  })
})

describe('sortOptionsFor', () => {
  it('lists the eight orders of the guide', () => {
    expect(sortOptionsFor(CATALOG).map((o) => o.label)).toEqual([
      'Relevancia',
      'Novedades',
      'Más vendidos',
      'Mejor valorados',
      'Título: A–Z',
      'Precio: menor a mayor',
      'Precio: mayor a menor',
      'Fecha de publicación',
    ])
  })

  it('the upcoming page orders by date soonest first', () => {
    const option = sortOptionsFor(UPCOMING).find((o) => o.label === 'Fecha de publicación')
    expect(option?.value).toBe('publicationDate,asc')
  })
})

describe('withPatch and withoutFilters', () => {
  it('a change goes back to the first page and keeps the rest', () => {
    const next = withPatch(url('genreId=g1&page=4&sort=title'), { type: 'MANGA' }, CATALOG)
    expect(next.toString()).toBe('genreId=g1&sort=title&type=MANGA')
  })

  it('a list repeats the param, replaces the old values, and an empty one removes it', () => {
    const added = withPatch(url('genreId=g1&sort=title'), { genreId: ['g1', 'g2'] }, CATALOG)
    expect(added.getAll('genreId')).toEqual(['g1', 'g2'])
    expect(withPatch(added, { genreId: [] }, CATALOG).has('genreId')).toBe(false)
  })

  it('moving to a page keeps it; page 1 is not written', () => {
    expect(withPatch(url('genreId=g1'), { page: '3' }, CATALOG).get('page')).toBe('3')
    expect(withPatch(url('page=3'), { page: '1' }, CATALOG).has('page')).toBe(false)
  })

  it('the default sort is not written to the URL', () => {
    expect(withPatch(url('sort=title'), { sort: 'relevance' }, CATALOG).has('sort')).toBe(false)
    const best: ListingPreset = { defaultSort: 'bestSelling' }
    expect(withPatch(url(''), { sort: 'relevance' }, best).get('sort')).toBe('relevance')
  })

  it('clearing drops the filters and keeps the order and the search text', () => {
    const next = withoutFilters(url('q=hola&sort=title&genreId=g1&available=true&page=2'))
    expect(next.toString()).toBe('q=hola&sort=title')
  })
})
