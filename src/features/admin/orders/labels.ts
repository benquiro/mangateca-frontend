import type { AdminOrderSummaryResponse } from '@/shared/api/generated/model'

type CancellationReason = NonNullable<AdminOrderSummaryResponse['cancellationReason']>

/** Who or what cancelled an order, as the administration reads it (guide, "Pedidos"). */
export const CANCELLATION_REASON: Record<CancellationReason, string> = {
  CUSTOMER: 'Cancelado por el cliente',
  EXPIRED: 'Venció el plazo de pago',
  ADMIN: 'Cancelado por la administración',
}
