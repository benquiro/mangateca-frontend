
/**
 * Transportista anterior; null si la orden no tenía despacho previo.
 * @nullable
 */
export type ShipmentCorrectionResponsePreviousCarrier = typeof ShipmentCorrectionResponsePreviousCarrier[keyof typeof ShipmentCorrectionResponsePreviousCarrier] | null;


export const ShipmentCorrectionResponsePreviousCarrier = {
  CHILEXPRESS: 'CHILEXPRESS',
  STARKEN: 'STARKEN',
  CORREOS_CHILE: 'CORREOS_CHILE',
  BLUE_EXPRESS: 'BLUE_EXPRESS',
} as const;
