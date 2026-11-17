
export type AdminListProductsStatus = typeof AdminListProductsStatus[keyof typeof AdminListProductsStatus] | null;


export const AdminListProductsStatus = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
  UNPUBLISHED: 'UNPUBLISHED',
} as const;
