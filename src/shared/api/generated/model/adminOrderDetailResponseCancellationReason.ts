
/**
 * @nullable
 */
export type AdminOrderDetailResponseCancellationReason = typeof AdminOrderDetailResponseCancellationReason[keyof typeof AdminOrderDetailResponseCancellationReason] | null;


export const AdminOrderDetailResponseCancellationReason = {
  CUSTOMER: 'CUSTOMER',
  EXPIRED: 'EXPIRED',
  ADMIN: 'ADMIN',
} as const;
