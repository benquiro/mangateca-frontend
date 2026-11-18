import { useSession } from '@/app/session/useSession'
import { useCountdown } from '@/shared/hooks/useCountdown'
import { useGetMyOrder, useListMyOrders } from '@/shared/api/generated/endpoints/orders/orders'

/**
 * The customer's order that still waits for payment, if its time has not run out. Creating the
 * order emptied the cart, so this is how the cart and the checkout let the customer go back to it.
 */
export function usePendingOrder() {
  const { status } = useSession()
  const list = useListMyOrders(
    { status: 'PENDING_PAYMENT', size: 1 },
    { query: { enabled: status === 'authenticated' } },
  )
  const id = list.data?.content?.[0]?.id
  const detail = useGetMyOrder(id ?? '', { query: { enabled: Boolean(id) } })

  const candidate = detail.data?.status === 'PENDING_PAYMENT' ? detail.data : undefined
  const seconds = useCountdown(candidate?.paymentDeadline)

  return {
    order: seconds === 0 ? undefined : candidate,
    isLoading: list.isLoading || detail.isLoading,
    error: list.error ?? detail.error,
    refetch: () => Promise.all([list.refetch(), detail.refetch()]),
  }
}
