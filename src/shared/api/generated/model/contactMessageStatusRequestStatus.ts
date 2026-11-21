
export type ContactMessageStatusRequestStatus = typeof ContactMessageStatusRequestStatus[keyof typeof ContactMessageStatusRequestStatus];


export const ContactMessageStatusRequestStatus = {
  HANDLED: 'HANDLED',
  PENDING: 'PENDING',
} as const;
