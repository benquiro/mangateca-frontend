import { useQueryClient, type QueryClient } from '@tanstack/react-query'

import { isApiError } from '@/shared/api/api-error'
import { fieldMessages } from '@/shared/api/errors'
import {
  getAdminGetLowStockReportQueryKey,
  getAdminGetPendingOrdersReportQueryKey,
} from '@/shared/api/generated/endpoints/admin-dashboard/admin-dashboard'
import {
  getAdminGetOrderQueryKey,
  getAdminListOrdersQueryKey,
  useAdminChangeOrderStatus,
  useAdminCorrectOrderShipment,
} from '@/shared/api/generated/endpoints/admin-orders/admin-orders'
import { getAdminListProductsQueryKey } from '@/shared/api/generated/endpoints/admin-products/admin-products'
import {
  getGetStockQueryKey,
  getListStockLevelsQueryKey,
  getListStockMovementsQueryKey,
} from '@/shared/api/generated/endpoints/admin-stock/admin-stock'
import type {
  AdminOrderDetailResponse,
  AdminOrderStatusRequest,
  ShipmentCorrectionRequest,
} from '@/shared/api/generated/model'

/**
 * What an order change leaves out of date: the lists and counters that show it, and, when the
 * units go back to the shelf (a cancellation), the stock screens of its products.
 */
export function refreshAfterChange(
  queryClient: QueryClient,
  order: AdminOrderDetailResponse,
  { returnsStock }: { returnsStock: boolean },
) {
  const keys = [
    getAdminListOrdersQueryKey(),
    getAdminGetPendingOrdersReportQueryKey(),
    ...(returnsStock
      ? [
          getListStockLevelsQueryKey(),
          getAdminGetLowStockReportQueryKey(),
          getAdminListProductsQueryKey(),
          ...(order.lines ?? []).flatMap(({ productId = '' }) => [
            getGetStockQueryKey(productId),
            getListStockMovementsQueryKey(productId),
          ]),
        ]
      : []),
  ]
  for (const queryKey of keys) void queryClient.invalidateQueries({ queryKey })
}

/**
 * The messages of a 400 that belong to the form's fields. Anything else the API says is not about
 * a field the person can fix, so it gets the dialog's general error instead.
 */
export function fieldErrors(error: unknown, names: readonly string[]) {
  const messages = fieldMessages(error)
  return Object.fromEntries(names.filter((name) => name in messages).map((n) => [n, messages[n]]))
}

/** Puts the focus on the first field of the form that has an error. */
export function focusFirstError(
  form: HTMLFormElement,
  errors: Record<string, string>,
  order: readonly string[],
) {
  const first = order.find((name) => name in errors)
  if (first) (form.elements.namedItem(first) as HTMLElement | null)?.focus()
}

/**
 * The two calls that change an order. Each answers with the updated order, which replaces what the
 * page shows. A refused change (`order-status-conflict`) means the screen was out of date, so the
 * order is read again; the error still reaches the dialog that asked.
 */
export function useOrderActions(order: AdminOrderDetailResponse) {
  const queryClient = useQueryClient()
  const status = useAdminChangeOrderStatus()
  const shipment = useAdminCorrectOrderShipment()
  const orderId = order.id ?? ''

  async function apply(call: () => Promise<AdminOrderDetailResponse>, returnsStock = false) {
    try {
      const updated = await call()
      queryClient.setQueryData(getAdminGetOrderQueryKey(orderId), updated)
      refreshAfterChange(queryClient, updated, { returnsStock })
      return updated
    } catch (error) {
      if (isApiError(error) && error.type === 'order-status-conflict') {
        void queryClient.invalidateQueries({ queryKey: getAdminGetOrderQueryKey(orderId) })
        refreshAfterChange(queryClient, order, { returnsStock: false })
      }
      throw error
    }
  }

  return {
    busy: status.isPending || shipment.isPending,
    changeStatus: (data: AdminOrderStatusRequest) =>
      apply(() => status.mutateAsync({ orderId, data }), data.status === 'CANCELLED'),
    correctShipment: (data: ShipmentCorrectionRequest) =>
      apply(() => shipment.mutateAsync({ orderId, data })),
  }
}
