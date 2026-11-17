
export type AdminListProductsType = typeof AdminListProductsType[keyof typeof AdminListProductsType] | null;


export const AdminListProductsType = {
  MANGA: 'MANGA',
  LIBRO: 'LIBRO',
  COMIC: 'COMIC',
} as const;
