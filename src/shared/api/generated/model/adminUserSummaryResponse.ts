
export interface AdminUserSummaryResponse {
  /** Cuentas con rol ADMIN, habilitadas o no. */
  adminCount: number;
  /** Cuentas de cualquier rol y estado. */
  totalAccounts: number;
}
