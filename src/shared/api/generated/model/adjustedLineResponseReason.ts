
/**
 * LINE_MAXIMUM (más de 10 por línea), STOCK (más que el stock), CART_FULL (50 líneas) o UNAVAILABLE (agotado o no publicado).
 */
export type AdjustedLineResponseReason = typeof AdjustedLineResponseReason[keyof typeof AdjustedLineResponseReason];


export const AdjustedLineResponseReason = {
  LINE_MAXIMUM: 'LINE_MAXIMUM',
  STOCK: 'STOCK',
  CART_FULL: 'CART_FULL',
  UNAVAILABLE: 'UNAVAILABLE',
} as const;
