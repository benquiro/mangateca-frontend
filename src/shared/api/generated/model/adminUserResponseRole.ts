
export type AdminUserResponseRole = typeof AdminUserResponseRole[keyof typeof AdminUserResponseRole];


export const AdminUserResponseRole = {
  CUSTOMER: 'CUSTOMER',
  ADMIN: 'ADMIN',
} as const;
