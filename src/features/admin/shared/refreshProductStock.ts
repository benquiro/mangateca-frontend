import type { QueryClient } from '@tanstack/react-query'

import { getAdminGetLowStockReportQueryKey } from '@/shared/api/generated/endpoints/admin-dashboard/admin-dashboard'
import { getAdminListProductsQueryKey } from '@/shared/api/generated/endpoints/admin-products/admin-products'
import {
  getGetStockQueryKey,
  getListStockLevelsQueryKey,
  getListStockMovementsQueryKey,
} from '@/shared/api/generated/endpoints/admin-stock/admin-stock'

/** What a change that puts units back on the shelf leaves out of date: the stock screens of these products. */
export function refreshProductStock(queryClient: QueryClient, productIds: readonly string[]) {
  const keys = [
    getListStockLevelsQueryKey(),
    getAdminGetLowStockReportQueryKey(),
    getAdminListProductsQueryKey(),
    ...productIds.flatMap((productId) => [
      getGetStockQueryKey(productId),
      getListStockMovementsQueryKey(productId),
    ]),
  ]
  for (const queryKey of keys) void queryClient.invalidateQueries({ queryKey })
}
