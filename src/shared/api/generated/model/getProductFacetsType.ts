
export type GetProductFacetsType = typeof GetProductFacetsType[keyof typeof GetProductFacetsType] | null;


export const GetProductFacetsType = {
  MANGA: 'MANGA',
  LIBRO: 'LIBRO',
  COMIC: 'COMIC',
} as const;
