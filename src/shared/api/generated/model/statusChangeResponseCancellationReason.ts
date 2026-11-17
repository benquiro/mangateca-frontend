
/**
 * @nullable
 */
export type StatusChangeResponseCancellationReason = typeof StatusChangeResponseCancellationReason[keyof typeof StatusChangeResponseCancellationReason] | null;


export const StatusChangeResponseCancellationReason = {
  CUSTOMER: 'CUSTOMER',
  EXPIRED: 'EXPIRED',
  ADMIN: 'ADMIN',
} as const;
