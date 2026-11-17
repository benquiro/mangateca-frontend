
export type ListReturnRequestsStatus = typeof ListReturnRequestsStatus[keyof typeof ListReturnRequestsStatus] | null;


export const ListReturnRequestsStatus = {
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED',
  REFUNDED: 'REFUNDED',
  REFUND_FAILED: 'REFUND_FAILED',
} as const;
