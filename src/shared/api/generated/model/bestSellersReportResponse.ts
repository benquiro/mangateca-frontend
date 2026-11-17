import type { BestSellerItem } from './bestSellerItem';

export interface BestSellersReportResponse {
  from: string;
  items: BestSellerItem[];
  to: string;
}
