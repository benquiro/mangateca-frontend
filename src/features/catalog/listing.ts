import type { ListProductsParams } from '@/shared/api/generated/model'
import { formatClp } from '@/shared/lib/format'

export const PAGE_SIZE = 24
/** The API counts pages from 0 and refuses anything above this index. */
const MAX_PAGE = 501

export const TYPES = [
  { value: 'MANGA', label: 'Manga' },
  { value: 'COMIC', label: 'Cómics' },
  { value: 'LIBRO', label: 'Libros' },
] as const
export type ProductType = (typeof TYPES)[number]['value']

export const PUBLISHED = [
  { value: 'month', label: 'Último mes' },
  { value: 'quarter', label: 'Últimos 3 meses' },
  { value: 'year', label: 'Este año' },
] as const
export type Published = (typeof PUBLISHED)[number]['value']

export const PRICE_PRESETS = [
  { label: 'Hasta $10.000', max: 10_000 },
  { label: '$10.000 – $20.000', min: 10_000, max: 20_000 },
  { label: 'Más de $20.000', min: 20_000 },
] as const

/** Values are what the API takes as `sort`, so links from the menus read the same way. */
const SORT_OPTIONS = [
  { value: 'relevance', label: 'Relevancia' },
  { value: 'createdAt,desc', label: 'Novedades' },
  { value: 'bestSelling', label: 'Más vendidos' },
  { value: 'rating', label: 'Mejor valorados' },
  { value: 'title', label: 'Título: A–Z' },
  { value: 'price,asc', label: 'Precio: menor a mayor' },
  { value: 'price,desc', label: 'Precio: mayor a menor' },
  { value: 'publicationDate,desc', label: 'Fecha de publicación' },
] as const

export interface ListingPreset {
  /** Filters the page fixes: always sent, never removable, and their control is hidden. */
  fixed?: {
    type?: ProductType
    q?: string
    onSale?: true
    /** Only titles published from today on. */
    upcoming?: true
  }
  defaultSort: string
}

/** The sort menu of a page; the upcoming page lists its dates soonest first. */
export function sortOptionsFor(preset: ListingPreset) {
  return SORT_OPTIONS.map((option) =>
    option.value.startsWith('publicationDate') && preset.fixed?.upcoming
      ? { ...option, value: 'publicationDate,asc' }
      : option,
  )
}

export interface ListingFilters {
  type?: ProductType
  genreId?: string
  authorId?: string
  publisherId?: string
  seriesId?: string
  minPrice?: number
  maxPrice?: number
  available: boolean
  onSale: boolean
  published?: Published
  sort: string
  /** Counted from 1, as in the URL. */
  page: number
}

/** Every param the listing keeps in the URL. */
export const FILTER_KEYS = [
  'type',
  'genreId',
  'authorId',
  'publisherId',
  'seriesId',
  'minPrice',
  'maxPrice',
  'available',
  'onSale',
  'published',
] as const

const positiveInt = (value: string | null) => {
  const n = Number(value)
  return value && Number.isInteger(n) && n > 0 ? n : undefined
}
const text = (value: string | null) => value?.trim() || undefined

/** Reads the URL. Anything that does not parse is ignored instead of breaking the page. */
export function parseFilters(params: URLSearchParams, preset: ListingPreset): ListingFilters {
  const type = params.get('type')
  const published = params.get('published')
  const sort = params.get('sort')
  const page = positiveInt(params.get('page')) ?? 1
  return {
    type: TYPES.find((t) => t.value === type)?.value,
    genreId: text(params.get('genreId')),
    authorId: text(params.get('authorId')),
    publisherId: text(params.get('publisherId')),
    seriesId: text(params.get('seriesId')),
    minPrice: positiveInt(params.get('minPrice')),
    maxPrice: positiveInt(params.get('maxPrice')),
    available: params.get('available') === 'true',
    onSale: params.get('onSale') === 'true',
    published: PUBLISHED.find((p) => p.value === published)?.value,
    sort:
      sortOptionsFor(preset).find((option) => option.value === sort)?.value ?? preset.defaultSort,
    page: Math.min(page, MAX_PAGE),
  }
}

/** `2026-11-17` in the visitor's calendar day (not UTC). */
export function isoDay(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** First day to include for a "published since" choice, relative to `today`. */
export function publishedFrom(choice: Published, today: Date) {
  if (choice === 'year') return `${today.getFullYear()}-01-01`
  const from = new Date(today)
  from.setMonth(from.getMonth() - (choice === 'month' ? 1 : 3))
  return isoDay(from)
}

/** What `GET /products` takes: the page's fixed filters plus whatever the URL asks for. */
/** A single page value as the one-element list the API filters take. */
const one = <T>(value: T | undefined): T[] | undefined => (value ? [value] : undefined)

export function toApiParams(
  filters: ListingFilters,
  preset: ListingPreset,
  today = new Date(),
): ListProductsParams {
  const fixed = preset.fixed ?? {}
  return {
    page: filters.page - 1,
    size: PAGE_SIZE,
    sort: filters.sort,
    q: fixed.q,
    // The API takes lists for these filters; the page keeps a single value for each.
    type: one(fixed.type ?? filters.type),
    genreId: one(filters.genreId),
    authorId: one(filters.authorId),
    publisherId: one(filters.publisherId),
    seriesId: one(filters.seriesId),
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    available: filters.available || undefined,
    onSale: fixed.onSale || filters.onSale || undefined,
    publishedFrom: fixed.upcoming
      ? isoDay(today)
      : filters.published
        ? publishedFrom(filters.published, today)
        : undefined,
  }
}

/** The URL after a change: values of `patch` replace the old ones and `undefined` removes them. */
export function withPatch(
  current: URLSearchParams,
  patch: Record<string, string | undefined>,
  preset: ListingPreset,
) {
  const next = new URLSearchParams(current)
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined || (key === 'sort' && value === preset.defaultSort)) next.delete(key)
    else next.set(key, value)
  }
  // Any change of filters or order starts again from the first page.
  if (!('page' in patch)) next.delete('page')
  if (next.get('page') === '1') next.delete('page')
  return next
}

/** The URL without any filter: the search text and the order stay. */
export function withoutFilters(current: URLSearchParams) {
  const next = new URLSearchParams(current)
  for (const key of FILTER_KEYS) next.delete(key)
  next.delete('page')
  return next
}

export function priceLabel(min?: number, max?: number) {
  if (min && max) return `${formatClp(min)} – ${formatClp(max)}`
  return min ? `Desde ${formatClp(min)}` : `Hasta ${formatClp(max ?? 0)}`
}
