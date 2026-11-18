import { useEffect } from 'react'
import { useOutletContext } from 'react-router'

/** How the purchase ended, when it did: the steps stop being links and `paid` checks the last one. */
export type CheckoutFinish = 'paid' | 'expired' | null

export interface CheckoutProgressContext {
  setFinish: (finish: CheckoutFinish) => void
}

/** A checkout page tells the layout that the order is paid or expired. */
export function useCheckoutFinish(finish: CheckoutFinish) {
  const context = useOutletContext<CheckoutProgressContext | undefined>()
  const setFinish = context?.setFinish
  useEffect(() => {
    setFinish?.(finish)
    return () => setFinish?.(null)
  }, [finish, setFinish])
}
