import type {
  AdminOrderStatusRequestCarrier,
  AdminOrderSummaryResponse,
} from '@/shared/api/generated/model'

/** The carriers the backend accepts (`Carrier.java`), in the order the dialog lists them. */
export const CARRIERS: Record<AdminOrderStatusRequestCarrier, string> = {
  CHILEXPRESS: 'Chilexpress',
  STARKEN: 'Starken',
  CORREOS_CHILE: 'Correos de Chile',
  BLUE_EXPRESS: 'Blue Express',
}

type CancellationReason = NonNullable<AdminOrderSummaryResponse['cancellationReason']>

/** Who or what cancelled an order, as the administration reads it (guide, "Pedidos"). */
export const CANCELLATION_REASON: Record<CancellationReason, string> = {
  CUSTOMER: 'Cancelado por el cliente',
  EXPIRED: 'Venció el plazo de pago',
  ADMIN: 'Cancelado por la administración',
}
