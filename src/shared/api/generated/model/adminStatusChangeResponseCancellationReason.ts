
/**
 * @nullable
 */
export type AdminStatusChangeResponseCancellationReason = typeof AdminStatusChangeResponseCancellationReason[keyof typeof AdminStatusChangeResponseCancellationReason] | null;


export const AdminStatusChangeResponseCancellationReason = {
  CUSTOMER: 'CUSTOMER',
  EXPIRED: 'EXPIRED',
  ADMIN: 'ADMIN',
} as const;
