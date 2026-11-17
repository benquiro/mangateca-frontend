
export type AdminOrderDetailResponseStatus = typeof AdminOrderDetailResponseStatus[keyof typeof AdminOrderDetailResponseStatus];


export const AdminOrderDetailResponseStatus = {
  PENDING_PAYMENT: 'PENDING_PAYMENT',
  PAID: 'PAID',
  SHIPPED: 'SHIPPED',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
} as const;
