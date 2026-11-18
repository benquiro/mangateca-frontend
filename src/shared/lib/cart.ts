import type { CartItemResponse } from '@/shared/api/generated/model'

/** Most units of one product in the cart (spec 006). */
export const MAX_LINE_QUANTITY = 10
/** Order total from which shipping is free. The API only gives what is missing; the product page needs the figure. */
export const FREE_SHIPPING_FROM = 50000

/** A line the customer cannot buy as it is: out of stock, withdrawn or asking for too many units. */
export function isCartBlocked(items: readonly CartItemResponse[]) {
  return items.some((item) => item.status !== 'AVAILABLE')
}

/**
 * Progress towards free shipping, from 0 to 1. The API only says how much is missing, so the
 * threshold is the subtotal plus that amount; the client never hardcodes it.
 */
export function freeShippingProgress(productsSubtotal: number, missing: number) {
  if (missing <= 0) return 1
  const threshold = productsSubtotal + missing
  return Math.min(1, Math.max(0, productsSubtotal / threshold))
}
