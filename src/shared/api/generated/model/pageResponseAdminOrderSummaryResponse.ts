import type { AdminOrderSummaryResponse } from './adminOrderSummaryResponse';
import type { PageMetadata } from './pageMetadata';

export interface PageResponseAdminOrderSummaryResponse {
  content?: AdminOrderSummaryResponse[];
  page?: PageMetadata;
}
