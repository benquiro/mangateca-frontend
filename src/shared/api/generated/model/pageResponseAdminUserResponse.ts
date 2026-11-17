import type { AdminUserResponse } from './adminUserResponse';
import type { PageMetadata } from './pageMetadata';

export interface PageResponseAdminUserResponse {
  content?: AdminUserResponse[];
  page?: PageMetadata;
}
