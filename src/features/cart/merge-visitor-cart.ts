import type { QueryClient } from '@tanstack/react-query'

import type { AdjustedLineResponse, CartResponse } from '@/shared/api/generated/model'
import { toasts } from '@/shared/hooks/useToast'
import { pluralize } from '@/shared/lib/format'

import { cartKey, mergeVisitorCart } from './cart-client'

/** One sentence per kind of change, or `null` when the merge kept everything as it was. */
export function describeAdjustedLines(
  adjustedLines: readonly AdjustedLineResponse[],
  cart: CartResponse,
) {
  const resized = adjustedLines
    .filter(({ reason }) => reason === 'LINE_MAXIMUM' || reason === 'STOCK')
    .map(({ productId }) => cart.items?.find((item) => item.productId === productId)?.title)
    .filter((title): title is string => Boolean(title))
  const left = adjustedLines.filter(
    ({ reason }) => reason === 'CART_FULL' || reason === 'UNAVAILABLE',
  )

  const parts: string[] = []
  if (resized.length) parts.push(`Ajustamos la cantidad de ${resized.join(' y ')}`)
  if (left.length) {
    parts.push(
      `${pluralize(left.length, 'producto', 'productos')} de tu carrito anterior no se ${
        left.length === 1 ? 'pudo' : 'pudieron'
      } sumar`,
    )
  }
  return parts.length ? parts.join('. ') : null
}

/**
 * Called right after signing in or registering: moves the visitor's cart into the account and
 * tells which lines changed. It never throws, so a failed merge cannot block the sign-in.
 */
export async function mergeVisitorCartInto(queryClient: QueryClient) {
  const merged = await mergeVisitorCart()
  if (!merged) return
  queryClient.setQueryData(cartKey(true), merged.cart)
  queryClient.removeQueries({ queryKey: cartKey(false) })
  const notice = describeAdjustedLines(merged.adjustedLines, merged.cart)
  if (notice) toasts.message(notice)
}
