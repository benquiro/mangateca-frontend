import type { AdminUserDetailResponseRole } from './adminUserDetailResponseRole';
import type { AdminUserDetailResponseStatus } from './adminUserDetailResponseStatus';

export interface AdminUserDetailResponse {
  createdAt: string;
  displayName: string;
  email: string;
  id: string;
  /** Pedidos de la cuenta, en cualquier estado. */
  orderCount: number;
  /** Reseñas de la cuenta, visibles u ocultas. */
  reviewCount: number;
  role: AdminUserDetailResponseRole;
  status: AdminUserDetailResponseStatus;
  /** Bloqueo temporal por intentos fallidos vigente (feature 002, FR-010). */
  temporarilyLocked: boolean;
  updatedAt: string;
}
