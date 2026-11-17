import { useMutation, useQueryClient } from '@tanstack/react-query'

import { useSession } from '@/app/session/useSession'
import type { CartResponse } from '@/shared/api/generated/model'
import { toUserMessage } from '@/shared/api/errors'
import { useToast } from '@/shared/hooks/useToast'

import { addItem, cartKey, removeItem, setQuantity } from './cart-client'

// Cart writes run one after another: two quick adds by a visitor must not open two carts.
const SCOPE = { id: 'cart' }

/** Shared by the three mutations: the response is the whole cart, so it replaces the cached one. */
function useCartMutationBase() {
  const { status } = useSession()
  const authenticated = status === 'authenticated'
  const queryClient = useQueryClient()
  const key = cartKey(authenticated)
  return {
    authenticated,
    onSuccess: (cart: CartResponse) => queryClient.setQueryData(key, cart),
    // A failed write may have left the cart different from what the screen shows.
    refresh: () => queryClient.invalidateQueries({ queryKey: key }),
  }
}

export interface AddToCartInput {
  productId: string
  quantity?: number
  /** Skip the "Añadido al carrito" card, for example when undoing a removal. */
  silent?: boolean
}

/** Adds a product for the account or, without a session, for the visitor's cart. */
export function useAddToCart() {
  const { authenticated, onSuccess, refresh } = useCartMutationBase()
  const toast = useToast()
  return useMutation({
    scope: SCOPE,
    mutationFn: ({ productId, quantity = 1 }: AddToCartInput) =>
      addItem(authenticated, productId, quantity),
    onSuccess: (cart, { productId, silent }) => {
      onSuccess(cart)
      if (silent) return
      const line = cart.items?.find((item) => item.productId === productId)
      toast.cartAdded({ title: line?.title ?? 'Producto', coverUrl: line?.coverUrl })
    },
    onError: (error) => {
      toast.message(toUserMessage(error))
      void refresh()
    },
  })
}

/** Changes the units of a line. The caller shows `cart-insufficient-stock` under the line. */
export function useSetCartQuantity() {
  const { authenticated, onSuccess, refresh } = useCartMutationBase()
  return useMutation({
    scope: SCOPE,
    mutationFn: ({ productId, quantity }: { productId: string; quantity: number }) =>
      setQuantity(authenticated, productId, quantity),
    onSuccess,
    onError: () => void refresh(),
  })
}

export function useRemoveCartItem() {
  const { authenticated, onSuccess, refresh } = useCartMutationBase()
  return useMutation({
    scope: SCOPE,
    mutationFn: (productId: string) => removeItem(authenticated, productId),
    onSuccess,
    onError: () => void refresh(),
  })
}
