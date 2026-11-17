
export type AdminUserDetailResponseRole = typeof AdminUserDetailResponseRole[keyof typeof AdminUserDetailResponseRole];


export const AdminUserDetailResponseRole = {
  CUSTOMER: 'CUSTOMER',
  ADMIN: 'ADMIN',
} as const;
