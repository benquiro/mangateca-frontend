import type { OrderSummaryResponse } from './orderSummaryResponse';
import type { PageMetadata } from './pageMetadata';

export interface PageResponseOrderSummaryResponse {
  content?: OrderSummaryResponse[];
  page?: PageMetadata;
}
