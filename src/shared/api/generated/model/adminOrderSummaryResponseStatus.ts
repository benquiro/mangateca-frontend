
export type AdminOrderSummaryResponseStatus = typeof AdminOrderSummaryResponseStatus[keyof typeof AdminOrderSummaryResponseStatus];


export const AdminOrderSummaryResponseStatus = {
  PENDING_PAYMENT: 'PENDING_PAYMENT',
  PAID: 'PAID',
  SHIPPED: 'SHIPPED',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
} as const;
