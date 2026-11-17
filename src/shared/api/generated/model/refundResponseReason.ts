
/**
 * Motivo del reembolso: ADMIN_CANCELLATION o LATE_APPROVAL.
 */
export type RefundResponseReason = typeof RefundResponseReason[keyof typeof RefundResponseReason];


export const RefundResponseReason = {
  ADMIN_CANCELLATION: 'ADMIN_CANCELLATION',
  LATE_APPROVAL: 'LATE_APPROVAL',
} as const;
