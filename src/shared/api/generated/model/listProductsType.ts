
export type ListProductsType = typeof ListProductsType[keyof typeof ListProductsType] | null;


export const ListProductsType = {
  MANGA: 'MANGA',
  LIBRO: 'LIBRO',
  COMIC: 'COMIC',
} as const;
