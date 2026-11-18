import { keepPreviousData } from '@tanstack/react-query'

import { useListRelatedProducts } from '@/shared/api/generated/endpoints/products/products'
import type { ProductSummaryResponse } from '@/shared/api/generated/model'

const NONE: ProductSummaryResponse[] = []

/**
 * "También te puede gustar": the products related to `productId` (`GET /products/{id}/related`),
 * without the ones in `exclude`. A failed, empty or missing request returns `[]`, which every row
 * reads as "hide me"; while `productId` changes, the previous products stay on screen.
 */
export function useRecommendations(
  productId: string | undefined,
  exclude: readonly string[] = NONE_IDS,
) {
  const query = useListRelatedProducts(productId ?? '', {
    query: { enabled: Boolean(productId), placeholderData: keepPreviousData },
  })
  const products = query.data ?? NONE
  if (exclude.length === 0) return products
  return products.filter((product) => !exclude.includes(product.id ?? ''))
}
const NONE_IDS: readonly string[] = []
