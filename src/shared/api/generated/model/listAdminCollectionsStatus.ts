
export type ListAdminCollectionsStatus = typeof ListAdminCollectionsStatus[keyof typeof ListAdminCollectionsStatus];


export const ListAdminCollectionsStatus = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
} as const;
