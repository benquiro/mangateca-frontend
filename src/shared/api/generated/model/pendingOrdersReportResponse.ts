import type { PendingOrderItem } from './pendingOrderItem';

export interface PendingOrdersReportResponse {
  orders: PendingOrderItem[];
  paidCount: number;
  pendingPaymentCount: number;
  totalCount: number;
}
