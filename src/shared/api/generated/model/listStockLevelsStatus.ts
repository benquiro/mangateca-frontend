
export type ListStockLevelsStatus = typeof ListStockLevelsStatus[keyof typeof ListStockLevelsStatus] | null;


export const ListStockLevelsStatus = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
  UNPUBLISHED: 'UNPUBLISHED',
} as const;
