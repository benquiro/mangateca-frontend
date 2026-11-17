import type { AdjustedLineResponseReason } from './adjustedLineResponseReason';

/**
 * Línea recortada u omitida en la fusión
 */
export interface AdjustedLineResponse {
  productId?: string;
  /** LINE_MAXIMUM (más de 10 por línea), STOCK (más que el stock), CART_FULL (50 líneas) o UNAVAILABLE (agotado o no publicado). */
  reason?: AdjustedLineResponseReason;
  /** Unidades que quedarían sin límites: las del cliente más las del invitado. */
  requestedQuantity?: number;
  /**
     * Unidades que quedaron en esa línea del carrito del cliente; 0 si no existe.
     * @minimum 0
     */
  resultingQuantity?: number;
}
