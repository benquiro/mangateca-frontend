import type { AdminUserResponseRole } from './adminUserResponseRole';
import type { AdminUserResponseStatus } from './adminUserResponseStatus';

export interface AdminUserResponse {
  createdAt: string;
  displayName: string;
  email: string;
  id: string;
  role: AdminUserResponseRole;
  status: AdminUserResponseStatus;
  /** Bloqueo temporal por intentos fallidos vigente (feature 002, FR-010). */
  temporarilyLocked: boolean;
}
