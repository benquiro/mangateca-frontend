
export type AdminUserResponseStatus = typeof AdminUserResponseStatus[keyof typeof AdminUserResponseStatus];


export const AdminUserResponseStatus = {
  ENABLED: 'ENABLED',
  BLOCKED: 'BLOCKED',
} as const;
