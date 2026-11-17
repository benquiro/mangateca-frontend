import type { PageMetadata } from './pageMetadata';
import type { PublicReviewResponse } from './publicReviewResponse';

export interface PageResponsePublicReviewResponse {
  content?: PublicReviewResponse[];
  page?: PageMetadata;
}
