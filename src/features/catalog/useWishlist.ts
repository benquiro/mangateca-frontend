import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router'

import { useSession } from '@/app/session/useSession'
import { toUserMessage } from '@/shared/api/errors'
import {
  addWishlistItem,
  findWishlistedProductIds,
  removeWishlistItem,
} from '@/shared/api/generated/endpoints/wishlist/wishlist'
import { useToast } from '@/shared/hooks/useToast'
import { markWishlisted, WISHLIST_IDS_KEY } from '@/shared/lib/wishlist'

/**
 * Which of the products on screen are on the account's wishlist. One request for the whole page of
 * results, never one per card. A visitor has no wishlist, so nothing is asked.
 */
export function useWishlistedIds(productIds: readonly string[]) {
  const { status } = useSession()
  const ids = [...productIds].sort()
  const query = useQuery({
    queryKey: [...WISHLIST_IDS_KEY, ids],
    queryFn: () => findWishlistedProductIds({ productId: ids }),
    enabled: status === 'authenticated' && ids.length > 0,
    select: (data) => new Set(data.productIds ?? []),
  })
  return query.data ?? EMPTY
}
const EMPTY: ReadonlySet<string> = new Set()

/**
 * The heart of a card. A visitor is sent to sign in and back to this very page; a full wishlist
 * (`wishlist-full`) shows the API's message and the heart stays empty.
 */
export function useToggleWishlist() {
  const { status } = useSession()
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  const queryClient = useQueryClient()
  const toast = useToast()
  const mutation = useMutation({
    mutationFn: ({ productId, saved }: { productId: string; saved: boolean }) =>
      saved ? removeWishlistItem(productId) : addWishlistItem(productId),
    onSuccess: (_data, { productId, saved }) => markWishlisted(queryClient, productId, !saved),
    onError: (error) => toast.message(toUserMessage(error)),
  })
  return {
    toggle(productId: string, saved: boolean) {
      if (status !== 'authenticated') {
        void navigate(`/login?redirect=${encodeURIComponent(pathname + search)}`)
        return
      }
      if (!mutation.isPending) mutation.mutate({ productId, saved })
    },
  }
}
