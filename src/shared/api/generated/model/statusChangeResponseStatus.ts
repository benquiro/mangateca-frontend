
export type StatusChangeResponseStatus = typeof StatusChangeResponseStatus[keyof typeof StatusChangeResponseStatus];


export const StatusChangeResponseStatus = {
  PENDING_PAYMENT: 'PENDING_PAYMENT',
  PAID: 'PAID',
  SHIPPED: 'SHIPPED',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
} as const;
