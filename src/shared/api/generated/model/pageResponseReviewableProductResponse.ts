import type { PageMetadata } from './pageMetadata';
import type { ReviewableProductResponse } from './reviewableProductResponse';

export interface PageResponseReviewableProductResponse {
  content?: ReviewableProductResponse[];
  page?: PageMetadata;
}
