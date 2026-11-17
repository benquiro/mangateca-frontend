
/**
 * Código del transportista.
 */
export type ShipmentResponseCarrier = typeof ShipmentResponseCarrier[keyof typeof ShipmentResponseCarrier];


export const ShipmentResponseCarrier = {
  CHILEXPRESS: 'CHILEXPRESS',
  STARKEN: 'STARKEN',
  CORREOS_CHILE: 'CORREOS_CHILE',
  BLUE_EXPRESS: 'BLUE_EXPRESS',
} as const;
