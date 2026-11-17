
/**
 * Transportista corregido.
 * @pattern CHILEXPRESS|STARKEN|CORREOS_CHILE|BLUE_EXPRESS
 */
export type ShipmentCorrectionRequestCarrier = typeof ShipmentCorrectionRequestCarrier[keyof typeof ShipmentCorrectionRequestCarrier];


export const ShipmentCorrectionRequestCarrier = {
  CHILEXPRESS: 'CHILEXPRESS',
  STARKEN: 'STARKEN',
  CORREOS_CHILE: 'CORREOS_CHILE',
  BLUE_EXPRESS: 'BLUE_EXPRESS',
} as const;
