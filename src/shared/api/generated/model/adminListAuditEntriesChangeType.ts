
export type AdminListAuditEntriesChangeType = typeof AdminListAuditEntriesChangeType[keyof typeof AdminListAuditEntriesChangeType] | null;


export const AdminListAuditEntriesChangeType = {
  PRODUCT_PRICE: 'PRODUCT_PRICE',
  PRODUCT_STATUS: 'PRODUCT_STATUS',
  STOCK_ADJUSTMENT: 'STOCK_ADJUSTMENT',
  ORDER_STATUS: 'ORDER_STATUS',
  ORDER_SHIPMENT: 'ORDER_SHIPMENT',
  RETURN_STATUS: 'RETURN_STATUS',
  REVIEW_STATUS: 'REVIEW_STATUS',
  ACCOUNT_ROLE: 'ACCOUNT_ROLE',
  ACCOUNT_STATUS: 'ACCOUNT_STATUS',
} as const;
