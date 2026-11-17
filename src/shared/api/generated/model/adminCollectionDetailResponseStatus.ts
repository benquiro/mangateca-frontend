
export type AdminCollectionDetailResponseStatus = typeof AdminCollectionDetailResponseStatus[keyof typeof AdminCollectionDetailResponseStatus];


export const AdminCollectionDetailResponseStatus = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
} as const;
