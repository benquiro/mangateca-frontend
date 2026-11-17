
export type PendingOrderItemStatus = typeof PendingOrderItemStatus[keyof typeof PendingOrderItemStatus];


export const PendingOrderItemStatus = {
  PENDING_PAYMENT: 'PENDING_PAYMENT',
  PAID: 'PAID',
} as const;
