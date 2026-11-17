import type { ContactMessageSummaryResponse } from './contactMessageSummaryResponse';
import type { PageMetadata } from './pageMetadata';

export interface PageResponseContactMessageSummaryResponse {
  content?: ContactMessageSummaryResponse[];
  page?: PageMetadata;
}
