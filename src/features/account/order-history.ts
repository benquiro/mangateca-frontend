import type { OrderDetailResponse } from '@/shared/api/generated/model'

import type { OrderStatus } from '@/shared/domain/order/OrderStatusBadge'

/** When the order reached `status`, from its history (the last time, if it happened twice). */
export function statusDate(order: OrderDetailResponse, status: OrderStatus): string | null {
  const entries = (order.statusHistory ?? []).filter((entry) => entry.status === status)
  return entries.at(-1)?.changedAt ?? null
}
