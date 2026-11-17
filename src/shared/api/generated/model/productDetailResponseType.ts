
export type ProductDetailResponseType = typeof ProductDetailResponseType[keyof typeof ProductDetailResponseType];


export const ProductDetailResponseType = {
  MANGA: 'MANGA',
  LIBRO: 'LIBRO',
  COMIC: 'COMIC',
} as const;
