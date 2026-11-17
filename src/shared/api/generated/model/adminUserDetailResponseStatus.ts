
export type AdminUserDetailResponseStatus = typeof AdminUserDetailResponseStatus[keyof typeof AdminUserDetailResponseStatus];


export const AdminUserDetailResponseStatus = {
  ENABLED: 'ENABLED',
  BLOCKED: 'BLOCKED',
} as const;
