
export type ListProductsTypeItem = typeof ListProductsTypeItem[keyof typeof ListProductsTypeItem];


export const ListProductsTypeItem = {
  MANGA: 'MANGA',
  LIBRO: 'LIBRO',
  COMIC: 'COMIC',
} as const;
