
export type CartItemResponseStatus = typeof CartItemResponseStatus[keyof typeof CartItemResponseStatus];


export const CartItemResponseStatus = {
  AVAILABLE: 'AVAILABLE',
  INSUFFICIENT_STOCK: 'INSUFFICIENT_STOCK',
  OUT_OF_STOCK: 'OUT_OF_STOCK',
  UNAVAILABLE: 'UNAVAILABLE',
} as const;
