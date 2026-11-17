
/**
 * @nullable
 */
export type OrderDetailResponseCancellationReason = typeof OrderDetailResponseCancellationReason[keyof typeof OrderDetailResponseCancellationReason] | null;


export const OrderDetailResponseCancellationReason = {
  CUSTOMER: 'CUSTOMER',
  EXPIRED: 'EXPIRED',
  ADMIN: 'ADMIN',
} as const;
