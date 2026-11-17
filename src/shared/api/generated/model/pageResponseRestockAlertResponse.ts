import type { PageMetadata } from './pageMetadata';
import type { RestockAlertResponse } from './restockAlertResponse';

export interface PageResponseRestockAlertResponse {
  content?: RestockAlertResponse[];
  page?: PageMetadata;
}
