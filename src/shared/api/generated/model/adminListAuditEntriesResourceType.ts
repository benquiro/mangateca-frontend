
export type AdminListAuditEntriesResourceType = typeof AdminListAuditEntriesResourceType[keyof typeof AdminListAuditEntriesResourceType] | null;


export const AdminListAuditEntriesResourceType = {
  PRODUCT: 'PRODUCT',
  ORDER: 'ORDER',
  REVIEW: 'REVIEW',
  ACCOUNT: 'ACCOUNT',
} as const;
