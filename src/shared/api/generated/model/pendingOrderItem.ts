import type { PendingOrderItemStatus } from './pendingOrderItemStatus';

export interface PendingOrderItem {
  id: string;
  status: PendingOrderItemStatus;
  total: number;
  totalQuantity: number;
  waitingSince: string;
}
