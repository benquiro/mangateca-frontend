import type { AdjustedLineResponse } from './adjustedLineResponse';
import type { CartResponse } from './cartResponse';

/**
 * Resultado de fusionar un carrito de invitado
 */
export interface MergeGuestCartResponse {
  /** Vacío si todas las líneas se sumaron completas. */
  adjustedLines: AdjustedLineResponse[];
  cart: CartResponse;
}
