
/**
 * Ausente o desconocido => 400 en `status`.
 * @pattern ENABLED|BLOCKED
 */
export type AdminUserStatusRequestStatus = typeof AdminUserStatusRequestStatus[keyof typeof AdminUserStatusRequestStatus];


export const AdminUserStatusRequestStatus = {
  ENABLED: 'ENABLED',
  BLOCKED: 'BLOCKED',
} as const;
