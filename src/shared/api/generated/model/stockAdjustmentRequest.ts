import type { StockAdjustmentRequestReason } from './stockAdjustmentRequestReason';

export interface StockAdjustmentRequest {
  /**
     * Distinto de 0; signo compatible con reason.
     * @minimum -100000
     * @maximum 100000
     */
  delta: number;
  /**
     * Opcional; se recortan los espacios externos y una nota vacía se guarda como nula.
     * @maxLength 500
     * @nullable
     */
  note?: string | null;
  /**
     * Un valor desconocido => 400 con errors en reason.
     * @pattern RESTOCK|CORRECTION|LOSS
     */
  reason: StockAdjustmentRequestReason;
  /**
     * Versión vigente del stock (0 si nunca se ajustó).
     * @minimum 0
     */
  version: number;
}
