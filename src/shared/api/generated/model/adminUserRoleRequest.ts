import type { AdminUserRoleRequestRole } from './adminUserRoleRequestRole';

export interface AdminUserRoleRequest {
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
     * Ausente o desconocido => 400 en `role`.
     * @pattern CUSTOMER|ADMIN
     */
  role: AdminUserRoleRequestRole;
  /**
     * Debe estar ausente o ser null.
     * @nullable
     */
  status?: string | null;
}
