
/**
 * Obligatorio con SHIPPED; con DELIVERED o CANCELLED => 400.
 * @pattern CHILEXPRESS|STARKEN|CORREOS_CHILE|BLUE_EXPRESS
 */
export type AdminOrderStatusRequestCarrier = typeof AdminOrderStatusRequestCarrier[keyof typeof AdminOrderStatusRequestCarrier];


export const AdminOrderStatusRequestCarrier = {
  CHILEXPRESS: 'CHILEXPRESS',
  STARKEN: 'STARKEN',
  CORREOS_CHILE: 'CORREOS_CHILE',
  BLUE_EXPRESS: 'BLUE_EXPRESS',
} as const;
