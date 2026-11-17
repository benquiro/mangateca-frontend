
export type AdminCollectionResponseStatus = typeof AdminCollectionResponseStatus[keyof typeof AdminCollectionResponseStatus];


export const AdminCollectionResponseStatus = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
} as const;
