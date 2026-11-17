
/**
 * Ausente o desconocido => 400 en `role`.
 * @pattern CUSTOMER|ADMIN
 */
export type AdminUserRoleRequestRole = typeof AdminUserRoleRequestRole[keyof typeof AdminUserRoleRequestRole];


export const AdminUserRoleRequestRole = {
  CUSTOMER: 'CUSTOMER',
  ADMIN: 'ADMIN',
} as const;
