
export type ProfileResponseRole = typeof ProfileResponseRole[keyof typeof ProfileResponseRole];


export const ProfileResponseRole = {
  CUSTOMER: 'CUSTOMER',
  ADMIN: 'ADMIN',
} as const;
