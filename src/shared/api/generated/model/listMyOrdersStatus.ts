
export type ListMyOrdersStatus = typeof ListMyOrdersStatus[keyof typeof ListMyOrdersStatus] | null;


export const ListMyOrdersStatus = {
  PENDING_PAYMENT: 'PENDING_PAYMENT',
  PAID: 'PAID',
  SHIPPED: 'SHIPPED',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
} as const;
