import type { RefundResponseReason } from './refundResponseReason';

export interface RefundResponse {
  /** Total de la orden en CLP. */
  amount?: number;
  /**
     * Referencia del reembolso.
     * @maxLength 64
     */
  gatewayReference?: string;
  /**
     * Referencia del pago aprobado reembolsado.
     * @maxLength 64
     */
  paymentGatewayReference?: string;
  /** Motivo del reembolso: ADMIN_CANCELLATION o LATE_APPROVAL. */
  reason?: RefundResponseReason;
  refundedAt?: string;
}
