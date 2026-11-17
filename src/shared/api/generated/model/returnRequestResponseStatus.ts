
export type ReturnRequestResponseStatus = typeof ReturnRequestResponseStatus[keyof typeof ReturnRequestResponseStatus];


export const ReturnRequestResponseStatus = {
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED',
  REFUNDED: 'REFUNDED',
  REFUND_FAILED: 'REFUND_FAILED',
} as const;
