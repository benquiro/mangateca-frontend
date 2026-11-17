
export type AdminProductSummaryResponseStatus = typeof AdminProductSummaryResponseStatus[keyof typeof AdminProductSummaryResponseStatus];


export const AdminProductSummaryResponseStatus = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
  UNPUBLISHED: 'UNPUBLISHED',
} as const;
