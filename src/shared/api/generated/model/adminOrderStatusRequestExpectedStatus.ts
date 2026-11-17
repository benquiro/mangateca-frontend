
/**
 * Obligatorio con CANCELLED: el estado que el administrador vio. Si no es el vigente => 409 `order-status-conflict`.
 * @pattern PENDING_PAYMENT|PAID
 */
export type AdminOrderStatusRequestExpectedStatus = typeof AdminOrderStatusRequestExpectedStatus[keyof typeof AdminOrderStatusRequestExpectedStatus];


export const AdminOrderStatusRequestExpectedStatus = {
  PENDING_PAYMENT: 'PENDING_PAYMENT',
  PAID: 'PAID',
} as const;
