import type { PaymentAttemptResponseResult } from './paymentAttemptResponseResult';

/**
 * Sin datos del medio de pago.
 */
export interface PaymentAttemptResponse {
  amount?: number;
  attemptedAt?: string;
  gatewayReference?: string;
  result?: PaymentAttemptResponseResult;
}
