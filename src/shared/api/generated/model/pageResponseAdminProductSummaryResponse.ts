import type { AdminProductSummaryResponse } from './adminProductSummaryResponse';
import type { PageMetadata } from './pageMetadata';

export interface PageResponseAdminProductSummaryResponse {
  content?: AdminProductSummaryResponse[];
  page?: PageMetadata;
}
