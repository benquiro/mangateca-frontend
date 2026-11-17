import type { AddressResponse } from './addressResponse';
import type { PageMetadata } from './pageMetadata';

export interface PageResponseAddressResponse {
  content?: AddressResponse[];
  page?: PageMetadata;
}
