import type { AdminReviewResponse } from './adminReviewResponse';
import type { PageMetadata } from './pageMetadata';

export interface PageResponseAdminReviewResponse {
  content?: AdminReviewResponse[];
  page?: PageMetadata;
}
