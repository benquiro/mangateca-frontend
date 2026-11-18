import type { OrderDetailResponse } from '@/shared/api/generated/model'

/** Where the payment page is, from the order the API returns and the attempt this tab sent. */

export function declinedCount(order: OrderDetailResponse | undefined) {
  return (order?.paymentAttempts ?? []).filter((attempt) => attempt.result === 'DECLINED').length
}

/** An attempt the gateway has not answered yet. */
export function hasPendingAttempt(order: OrderDetailResponse | undefined) {
  return (order?.paymentAttempts ?? []).some((attempt) => attempt.result === 'PENDING')
}

export interface SubmittedPayment {
  /** How many attempts were already declined when it was sent, to recognise a new rejection. */
  declinedBefore: number
}

/** The gateway rejected the attempt sent from this tab. */
export function wasDeclined(
  order: OrderDetailResponse | undefined,
  submitted: SubmittedPayment | null,
) {
  return submitted !== null && declinedCount(order) > submitted.declinedBefore
}

/** The payment is in the gateway's hands: show "Estamos confirmando tu pago" and ask again. */
export function isProcessing(
  order: OrderDetailResponse | undefined,
  submitted: SubmittedPayment | null,
) {
  if (order?.status !== 'PENDING_PAYMENT') return false
  return (submitted !== null && !wasDeclined(order, submitted)) || hasPendingAttempt(order)
}
