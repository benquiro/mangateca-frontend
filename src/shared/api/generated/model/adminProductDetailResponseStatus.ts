
export type AdminProductDetailResponseStatus = typeof AdminProductDetailResponseStatus[keyof typeof AdminProductDetailResponseStatus];


export const AdminProductDetailResponseStatus = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
  UNPUBLISHED: 'UNPUBLISHED',
} as const;
