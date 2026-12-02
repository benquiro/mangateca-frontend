import type { ProductSummaryResponse } from '@/shared/api/generated/model'

import type { ProductBadgeKind } from './ProductBadge'

/** A title counts as "Novedad" for this many days after its first publication in the store. */
export const NEW_FOR_DAYS = 30

const DAY_MS = 24 * 60 * 60 * 1000

/**
 * The one label over a card's cover. When several apply, the one that changes what the person can do
 * wins: sold out, then not yet released, then sale, then low stock, then new.
 */
export function cardBadge(
  product: Pick<
    ProductSummaryResponse,
    'available' | 'offer' | 'lowStock' | 'addedAt' | 'publicationDate'
  >,
  now: Date = new Date(),
): ProductBadgeKind | undefined {
  if (product.available === false) return 'sold-out'
  if (product.publicationDate && product.publicationDate > localIsoDate(now)) return 'upcoming'
  if (product.offer) return 'sale'
  if (product.lowStock) return 'last-units'
  if (product.addedAt && now.getTime() - Date.parse(product.addedAt) <= NEW_FOR_DAYS * DAY_MS) {
    return 'new'
  }
  return undefined
}

function localIsoDate(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}
