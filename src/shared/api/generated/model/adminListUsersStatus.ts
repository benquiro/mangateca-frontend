
export type AdminListUsersStatus = typeof AdminListUsersStatus[keyof typeof AdminListUsersStatus] | null;


export const AdminListUsersStatus = {
  ENABLED: 'ENABLED',
  BLOCKED: 'BLOCKED',
} as const;
