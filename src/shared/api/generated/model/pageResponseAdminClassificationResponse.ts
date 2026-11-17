import type { AdminClassificationResponse } from './adminClassificationResponse';
import type { PageMetadata } from './pageMetadata';

export interface PageResponseAdminClassificationResponse {
  content?: AdminClassificationResponse[];
  page?: PageMetadata;
}
