
export type AdminListUsersRole = typeof AdminListUsersRole[keyof typeof AdminListUsersRole] | null;


export const AdminListUsersRole = {
  CUSTOMER: 'CUSTOMER',
  ADMIN: 'ADMIN',
} as const;
