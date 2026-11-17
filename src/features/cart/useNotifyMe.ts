import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'

import { useSession } from '@/app/session/useSession'
import { toUserMessage } from '@/shared/api/errors'
import { addWishlistItem } from '@/shared/api/generated/endpoints/wishlist/wishlist'
import { useToast } from '@/shared/hooks/useToast'
import { markWishlisted } from '@/shared/lib/wishlist'

/**
 * "Avisarme" for a sold-out product: it joins the wishlist, which is also where the restock
 * email comes from. Without a session the visitor is sent to sign in and back.
 */
export function useNotifyMe(returnTo: string) {
  const { status } = useSession()
  const navigate = useNavigate()
  const toast = useToast()
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: (productId: string) => addWishlistItem(productId),
    // It is the same wishlist: the heart of that product fills in every list.
    onSuccess: (_data, productId) => markWishlisted(queryClient, productId, true),
    onError: (error) => toast.message(toUserMessage(error)),
  })
  return {
    notified: mutation.isSuccess,
    pending: mutation.isPending,
    notify(productId: string) {
      if (status !== 'authenticated') {
        void navigate(`/login?redirect=${encodeURIComponent(returnTo)}`)
        return
      }
      mutation.mutate(productId)
    },
  }
}
