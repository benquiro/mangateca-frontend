
/**
 * Un valor desconocido => 400 con errors en reason.
 * @pattern RESTOCK|CORRECTION|LOSS
 */
export type StockAdjustmentRequestReason = typeof StockAdjustmentRequestReason[keyof typeof StockAdjustmentRequestReason];


export const StockAdjustmentRequestReason = {
  RESTOCK: 'RESTOCK',
  CORRECTION: 'CORRECTION',
  LOSS: 'LOSS',
} as const;
