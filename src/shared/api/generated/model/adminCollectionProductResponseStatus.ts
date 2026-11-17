
export type AdminCollectionProductResponseStatus = typeof AdminCollectionProductResponseStatus[keyof typeof AdminCollectionProductResponseStatus];


export const AdminCollectionProductResponseStatus = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
  UNPUBLISHED: 'UNPUBLISHED',
} as const;
