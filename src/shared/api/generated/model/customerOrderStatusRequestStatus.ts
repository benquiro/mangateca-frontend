
/**
 * El cliente solo puede cancelar su orden.
 * @pattern CANCELLED
 */
export type CustomerOrderStatusRequestStatus = typeof CustomerOrderStatusRequestStatus[keyof typeof CustomerOrderStatusRequestStatus];


export const CustomerOrderStatusRequestStatus = {
  CANCELLED: 'CANCELLED',
} as const;
