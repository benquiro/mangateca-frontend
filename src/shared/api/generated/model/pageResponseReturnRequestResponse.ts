import type { PageMetadata } from './pageMetadata';
import type { ReturnRequestResponse } from './returnRequestResponse';

export interface PageResponseReturnRequestResponse {
  content?: ReturnRequestResponse[];
  page?: PageMetadata;
}
