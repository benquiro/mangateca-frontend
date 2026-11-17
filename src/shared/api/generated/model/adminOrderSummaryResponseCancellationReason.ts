
/**
 * @nullable
 */
export type AdminOrderSummaryResponseCancellationReason = typeof AdminOrderSummaryResponseCancellationReason[keyof typeof AdminOrderSummaryResponseCancellationReason] | null;


export const AdminOrderSummaryResponseCancellationReason = {
  CUSTOMER: 'CUSTOMER',
  EXPIRED: 'EXPIRED',
  ADMIN: 'ADMIN',
} as const;
