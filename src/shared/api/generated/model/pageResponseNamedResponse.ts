import type { NamedResponse } from './namedResponse';
import type { PageMetadata } from './pageMetadata';

export interface PageResponseNamedResponse {
  content?: NamedResponse[];
  page?: PageMetadata;
}
