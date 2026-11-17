import type { ShipmentResponseCarrier } from './shipmentResponseCarrier';

export interface ShipmentResponse {
  /** Código del transportista. */
  carrier?: ShipmentResponseCarrier;
  /** Nombre legible del transportista. */
  carrierName?: string;
  /** Instante en que se despachó la orden. */
  shippedAt?: string;
  /**
     * Número de guía del envío.
     * @minLength 4
     * @maxLength 40
     * @pattern ^[A-Za-z0-9-]{4,40}$
     */
  trackingNumber?: string;
  /** URL pública de seguimiento en el portal del transportista. */
  trackingUrl?: string;
}
