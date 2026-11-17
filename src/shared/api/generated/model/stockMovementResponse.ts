import type { StockMovementResponseReason } from './stockMovementResponseReason';

export interface StockMovementResponse {
  /**
     * Correo del administrador al momento del ajuste; null en movimientos ORDER, RELEASE y RETURN.
     * @nullable
     */
  adminEmail?: string | null;
  /**
     * null en movimientos ORDER, RELEASE y RETURN.
     * @nullable
     */
  adminId?: string | null;
  createdAt?: string;
  delta?: number;
  id?: string;
  /** @nullable */
  note?: string | null;
  /**
     * Orden que causó el movimiento; null en ajustes del administrador.
     * @nullable
     */
  orderId?: string | null;
  quantityAfter?: number;
  reason?: StockMovementResponseReason;
}
