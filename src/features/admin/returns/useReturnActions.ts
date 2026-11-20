import { useQueryClient } from '@tanstack/react-query'

import { isApiError } from '@/shared/api/api-error'
import { getAdminGetOrderQueryKey } from '@/shared/api/generated/endpoints/admin-orders/admin-orders'
import {
  getListReturnRequestsQueryKey,
  useConfirmReturnReceipt,
  useDecideReturnRequest,
} from '@/shared/api/generated/endpoints/admin-returns/admin-returns'
import type {
  DecideReturnRequestRequest,
  ReturnRequestResponse,
} from '@/shared/api/generated/model'

import { refreshProductStock } from '../shared/refreshProductStock'

/**
 * The two calls that move a return request. Every list of requests is read again after them (that
 * also updates the sidebar and Panel counters); a refused change means the screen was out of date,
 * and a failed refund moved the request to "Reembolso fallido", so both refresh too, and the
 * error still reaches the dialog that asked. A refund puts the units back on the shelf and
 * changes its order.
 */
export function useReturnActions() {
  const queryClient = useQueryClient()
  const decision = useDecideReturnRequest()
  const receipt = useConfirmReturnReceipt()

  const refreshList = () =>
    void queryClient.invalidateQueries({ queryKey: getListReturnRequestsQueryKey() })

  async function apply(call: () => Promise<ReturnRequestResponse>) {
    try {
      const updated = await call()
      refreshList()
      return updated
    } catch (error) {
      if (
        isApiError(error) &&
        (error.type === 'return-request-state' || error.type === 'refund-failed')
      ) {
        refreshList()
      }
      throw error
    }
  }

  return {
    busy: decision.isPending || receipt.isPending,
    decide: (request: ReturnRequestResponse, data: DecideReturnRequestRequest) =>
      apply(() => decision.mutateAsync({ id: request.id ?? '', data })),
    receive: async (request: ReturnRequestResponse) => {
      const updated = await apply(() => receipt.mutateAsync({ id: request.id ?? '' }))
      refreshProductStock(
        queryClient,
        (request.lines ?? []).map(({ productId = '' }) => productId),
      )
      void queryClient.invalidateQueries({
        queryKey: getAdminGetOrderQueryKey(request.orderId ?? ''),
      })
      return updated
    },
  }
}
