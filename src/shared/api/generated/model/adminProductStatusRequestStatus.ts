
export type AdminProductStatusRequestStatus = typeof AdminProductStatusRequestStatus[keyof typeof AdminProductStatusRequestStatus];


export const AdminProductStatusRequestStatus = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
  UNPUBLISHED: 'UNPUBLISHED',
} as const;
