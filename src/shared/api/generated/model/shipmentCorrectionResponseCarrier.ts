
/**
 * Transportista corregido.
 */
export type ShipmentCorrectionResponseCarrier = typeof ShipmentCorrectionResponseCarrier[keyof typeof ShipmentCorrectionResponseCarrier];


export const ShipmentCorrectionResponseCarrier = {
  CHILEXPRESS: 'CHILEXPRESS',
  STARKEN: 'STARKEN',
  CORREOS_CHILE: 'CORREOS_CHILE',
  BLUE_EXPRESS: 'BLUE_EXPRESS',
} as const;
