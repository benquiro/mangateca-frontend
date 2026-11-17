import type { ShipmentCorrectionResponseCarrier } from './shipmentCorrectionResponseCarrier';
import type { ShipmentCorrectionResponsePreviousCarrier } from './shipmentCorrectionResponsePreviousCarrier';

export interface ShipmentCorrectionResponse {
  /** Correo del administrador que registró la corrección. */
  adminEmail?: string;
  /** Identificador del administrador que registró la corrección. */
  adminId?: string;
  /** Transportista corregido. */
  carrier?: ShipmentCorrectionResponseCarrier;
  /** Instante en que se registró la corrección. */
  correctedAt?: string;
  /**
     * Transportista anterior; null si la orden no tenía despacho previo.
     * @nullable
     */
  previousCarrier?: ShipmentCorrectionResponsePreviousCarrier;
  /**
     * Número de guía anterior; null si la orden no tenía despacho previo.
     * @nullable
     */
  previousTrackingNumber?: string | null;
  /**
     * Número de guía corregido.
     * @minLength 4
     * @maxLength 40
     * @pattern ^[A-Za-z0-9-]{4,40}$
     */
  trackingNumber?: string;
}
