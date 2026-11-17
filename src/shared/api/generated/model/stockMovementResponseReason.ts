
export type StockMovementResponseReason = typeof StockMovementResponseReason[keyof typeof StockMovementResponseReason];


export const StockMovementResponseReason = {
  RESTOCK: 'RESTOCK',
  CORRECTION: 'CORRECTION',
  LOSS: 'LOSS',
  ORDER: 'ORDER',
  RELEASE: 'RELEASE',
  RETURN: 'RETURN',
} as const;
