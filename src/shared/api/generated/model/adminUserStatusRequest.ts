import type { AdminUserStatusRequestStatus } from './adminUserStatusRequestStatus';

export interface AdminUserStatusRequest {
  /**
     * Debe estar ausente o ser null.
     * @nullable
     */
  email?: string | null;
  /**
     * Debe estar ausente o ser null.
     * @nullable
     */
  enabled?: boolean | null;
  /**
     * Debe estar ausente o ser null.
     * @nullable
     */
  password?: string | null;
  /**
     * Debe estar ausente o ser null.
     * @nullable
     */
  role?: string | null;
  /**
     * Ausente o desconocido => 400 en `status`.
     * @pattern ENABLED|BLOCKED
     */
  status: AdminUserStatusRequestStatus;
}
