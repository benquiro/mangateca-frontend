import type { ShipmentCorrectionRequestCarrier } from './shipmentCorrectionRequestCarrier';

export interface ShipmentCorrectionRequest {
  /**
     * Transportista corregido.
     * @pattern CHILEXPRESS|STARKEN|CORREOS_CHILE|BLUE_EXPRESS
     */
  carrier: ShipmentCorrectionRequestCarrier;
  /**
     * Número de guía corregido. Se recorta antes de validar.
     * @minLength 4
     * @maxLength 40
     * @pattern ^[A-Za-z0-9-]{4,40}$
     */
  trackingNumber: string;
}
