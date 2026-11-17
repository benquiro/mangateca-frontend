
export type ProductSummaryResponseType = typeof ProductSummaryResponseType[keyof typeof ProductSummaryResponseType];


export const ProductSummaryResponseType = {
  MANGA: 'MANGA',
  LIBRO: 'LIBRO',
  COMIC: 'COMIC',
} as const;
