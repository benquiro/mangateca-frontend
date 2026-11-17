import type { MyReviewResponse } from './myReviewResponse';
import type { PageMetadata } from './pageMetadata';

export interface PageResponseMyReviewResponse {
  content?: MyReviewResponse[];
  page?: PageMetadata;
}
