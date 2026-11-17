
export type AdminProductRequestType = typeof AdminProductRequestType[keyof typeof AdminProductRequestType];


export const AdminProductRequestType = {
  MANGA: 'MANGA',
  LIBRO: 'LIBRO',
  COMIC: 'COMIC',
} as const;
