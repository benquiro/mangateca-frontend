import type { LowStockProductItem } from './lowStockProductItem';

export interface LowStockReportResponse {
  lowStockCount: number;
  outOfStockCount: number;
  products: LowStockProductItem[];
  threshold: number;
  totalUnits: number;
}
