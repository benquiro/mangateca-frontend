
export type OrderSummaryResponseStatus = typeof OrderSummaryResponseStatus[keyof typeof OrderSummaryResponseStatus];


export const OrderSummaryResponseStatus = {
  PENDING_PAYMENT: 'PENDING_PAYMENT',
  PAID: 'PAID',
  SHIPPED: 'SHIPPED',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
} as const;
