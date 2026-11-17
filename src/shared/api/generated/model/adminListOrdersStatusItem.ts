
export type AdminListOrdersStatusItem = typeof AdminListOrdersStatusItem[keyof typeof AdminListOrdersStatusItem];


export const AdminListOrdersStatusItem = {
  PENDING_PAYMENT: 'PENDING_PAYMENT',
  PAID: 'PAID',
  SHIPPED: 'SHIPPED',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
} as const;
