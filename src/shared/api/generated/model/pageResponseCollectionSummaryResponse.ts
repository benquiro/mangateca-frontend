import type { CollectionSummaryResponse } from './collectionSummaryResponse';
import type { PageMetadata } from './pageMetadata';

export interface PageResponseCollectionSummaryResponse {
  content?: CollectionSummaryResponse[];
  page?: PageMetadata;
}
