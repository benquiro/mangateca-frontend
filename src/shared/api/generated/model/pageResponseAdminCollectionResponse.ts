import type { AdminCollectionResponse } from './adminCollectionResponse';
import type { PageMetadata } from './pageMetadata';

export interface PageResponseAdminCollectionResponse {
  content?: AdminCollectionResponse[];
  page?: PageMetadata;
}
