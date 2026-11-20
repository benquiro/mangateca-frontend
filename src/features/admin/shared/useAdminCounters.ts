import { useAdminGetPendingOrdersReport } from '@/shared/api/generated/endpoints/admin-dashboard/admin-dashboard'
import { useListContactMessages } from '@/shared/api/generated/endpoints/admin-contact/admin-contact'
import { useListReturnRequests } from '@/shared/api/generated/endpoints/admin-returns/admin-returns'

export interface AdminCounters {
  /** Paid orders waiting to be shipped. */
  orders: number | undefined
  /** Return requests waiting for a decision. */
  returns: number | undefined
  /** Contact messages nobody has handled. */
  messages: number | undefined
}

/**
 * What is waiting for an action, for the sidebar. A counter that fails to load stays `undefined`:
 * the link works without it.
 */
export function useAdminCounters(): AdminCounters {
  const orders = useAdminGetPendingOrdersReport()
  const returns = useListReturnRequests({ status: 'PENDING', size: 1 })
  const messages = useListContactMessages({ status: 'PENDING', size: 1 })

  return {
    orders: orders.data?.paidCount,
    returns: returns.data?.page?.totalElements,
    messages: messages.data?.page?.totalElements,
  }
}
