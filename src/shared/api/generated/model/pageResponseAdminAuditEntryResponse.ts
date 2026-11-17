import type { AdminAuditEntryResponse } from './adminAuditEntryResponse';
import type { PageMetadata } from './pageMetadata';

export interface PageResponseAdminAuditEntryResponse {
  content?: AdminAuditEntryResponse[];
  page?: PageMetadata;
}
