import type { AdminSeriesResponse } from './adminSeriesResponse';
import type { PageMetadata } from './pageMetadata';

export interface PageResponseAdminSeriesResponse {
  content?: AdminSeriesResponse[];
  page?: PageMetadata;
}
