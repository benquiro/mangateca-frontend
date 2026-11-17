
export type AdminStatusChangeResponseStatus = typeof AdminStatusChangeResponseStatus[keyof typeof AdminStatusChangeResponseStatus];


export const AdminStatusChangeResponseStatus = {
  PENDING_PAYMENT: 'PENDING_PAYMENT',
  PAID: 'PAID',
  SHIPPED: 'SHIPPED',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
} as const;
