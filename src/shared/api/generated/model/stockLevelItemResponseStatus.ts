
export type StockLevelItemResponseStatus = typeof StockLevelItemResponseStatus[keyof typeof StockLevelItemResponseStatus];


export const StockLevelItemResponseStatus = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
  UNPUBLISHED: 'UNPUBLISHED',
} as const;
