import { keepPreviousData } from '@tanstack/react-query'

import { useListProducts } from '@/shared/api/generated/endpoints/products/products'
import type { CollectionSummaryResponse, ListProductsParams } from '@/shared/api/generated/model'
import { formatNumber } from '@/shared/lib/format'

/** The collection behind the "Ediciones de coleccionista" promotion and row (seeded by the backend). */
export const COLLECTOR_SLUG = 'coleccionismo'
export const HOME_ROW_SIZE = 10
/** Titles shown in the main block: the first collections, in the order the shop set. */
export const HERO_SLIDES = 3

/** Collections in the order of their `position` (the slug breaks ties, as the API does). */
export function byPosition(collections: CollectionSummaryResponse[]) {
  return [...collections].sort(
    (a, b) => (a.position ?? 0) - (b.position ?? 0) || (a.slug ?? '').localeCompare(b.slug ?? ''),
  )
}

/**
 * One home row. A failed or empty request leaves `products` empty, which each section reads as
 * "hide me"; while the type filter changes, the previous cards stay on screen.
 */
export function useHomeProducts(params: ListProductsParams) {
  const query = useListProducts(params, { query: { placeholderData: keepPreviousData } })
  return {
    products: query.data?.content ?? [],
    pending: query.isPending,
    refreshing: query.isPlaceholderData,
  }
}

/** `1234` → `1.234 títulos` (the count a tile shows). */
export function titlesLabel(count: number) {
  return `${formatNumber(count)} ${count === 1 ? 'título' : 'títulos'}`
}

/** Soft green wash, as in the prototype tiles. */
export const TILE_TINT = {
  backgroundImage:
    'linear-gradient(135deg, color-mix(in oklab, var(--primary) 16%, var(--card)), var(--card) 70%)',
}
