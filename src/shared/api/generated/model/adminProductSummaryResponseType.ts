
export type AdminProductSummaryResponseType = typeof AdminProductSummaryResponseType[keyof typeof AdminProductSummaryResponseType];


export const AdminProductSummaryResponseType = {
  MANGA: 'MANGA',
  LIBRO: 'LIBRO',
  COMIC: 'COMIC',
} as const;
