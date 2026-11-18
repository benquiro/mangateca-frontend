import type { ProductDetailResponse, ProductSummaryResponse } from '@/shared/api/generated/model'

const STORAGE_KEY = 'mangateca.recently-viewed'
export const MAX_RECENT = 12

function isSnapshot(value: unknown): value is ProductSummaryResponse {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { id?: unknown }).id === 'string' &&
    typeof (value as { title?: unknown }).title === 'string'
  )
}

/** Products opened lately, newest first. Storage that is blocked or holds anything else reads as empty. */
export function readRecentlyViewed(): ProductSummaryResponse[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed.filter(isSnapshot) : []
  } catch {
    return []
  }
}

/**
 * Puts the product at the front of the list, without repeating it, keeping only the last
 * `MAX_RECENT`. It stores what a card needs (not the whole page), so the row can be drawn
 * without asking the API again. A write that fails is ignored: the feature is a convenience.
 */
export function rememberProduct(product: ProductDetailResponse) {
  if (!product.id) return
  const snapshot: ProductSummaryResponse = {
    id: product.id,
    title: product.title,
    type: product.type,
    price: product.price,
    coverUrl: product.coverUrl,
    authors: product.authors,
    offer: product.offer,
    series: product.series,
    volumeNumber: product.volumeNumber,
  }
  const others = readRecentlyViewed().filter((item) => item.id !== product.id)
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([snapshot, ...others].slice(0, MAX_RECENT)))
  } catch {
    // Private mode or a full quota: nothing to do.
  }
}
