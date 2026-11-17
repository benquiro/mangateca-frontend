import { useQuery } from '@tanstack/react-query'

import { useSession } from '@/app/session/useSession'

import { cartKey, fetchCart } from './cart-client'

/**
 * The cart of whoever is browsing: the account's or the visitor's. It waits for the session to
 * be known, because the two live in different endpoints.
 */
export function useCart() {
  const { status } = useSession()
  const authenticated = status === 'authenticated'
  return useQuery({
    queryKey: cartKey(authenticated),
    queryFn: () => fetchCart(authenticated),
    enabled: status !== 'loading',
  })
}
