import type { QueryClient } from '@tanstack/react-query'

import type { WishlistProductIdsResponse } from '@/shared/api/generated/model'

/** Prefix of every "which of these products are on my wishlist" query. */
export const WISHLIST_IDS_KEY = ['wishlist-product-ids'] as const

/**
 * Keeps every cached answer in step with a change made elsewhere (a heart, "Avisarme"), so a
 * product shows the same state in every list without asking the API again.
 */
export function markWishlisted(queryClient: QueryClient, productId: string, wishlisted: boolean) {
  queryClient.setQueriesData<WishlistProductIdsResponse>({ queryKey: WISHLIST_IDS_KEY }, (old) => {
    if (!old) return old
    const rest = (old.productIds ?? []).filter((id) => id !== productId)
    return { ...old, productIds: wishlisted ? [...rest, productId] : rest }
  })
}
