import type { PageMetadata } from './pageMetadata';
import type { SeriesResponse } from './seriesResponse';

export interface PageResponseSeriesResponse {
  content?: SeriesResponse[];
  page?: PageMetadata;
}
