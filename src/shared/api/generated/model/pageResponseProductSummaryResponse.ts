import type { PageMetadata } from './pageMetadata';
import type { ProductSummaryResponse } from './productSummaryResponse';

export interface PageResponseProductSummaryResponse {
  content?: ProductSummaryResponse[];
  page?: PageMetadata;
}
