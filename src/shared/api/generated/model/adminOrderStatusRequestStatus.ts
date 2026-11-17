
/**
 * SHIPPED (desde PAID), DELIVERED (desde SHIPPED) o CANCELLED (desde PENDING_PAYMENT o PAID).
 * @pattern SHIPPED|DELIVERED|CANCELLED
 */
export type AdminOrderStatusRequestStatus = typeof AdminOrderStatusRequestStatus[keyof typeof AdminOrderStatusRequestStatus];


export const AdminOrderStatusRequestStatus = {
  SHIPPED: 'SHIPPED',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
} as const;
