import type { AdminProductStatusRequestStatus } from './adminProductStatusRequestStatus';

export interface AdminProductStatusRequest {
  status: AdminProductStatusRequestStatus;
  /** @minimum 0 */
  version: number;
}
