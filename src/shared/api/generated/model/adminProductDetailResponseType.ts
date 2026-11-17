
export type AdminProductDetailResponseType = typeof AdminProductDetailResponseType[keyof typeof AdminProductDetailResponseType];


export const AdminProductDetailResponseType = {
  MANGA: 'MANGA',
  LIBRO: 'LIBRO',
  COMIC: 'COMIC',
} as const;
