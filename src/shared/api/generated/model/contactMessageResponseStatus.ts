
export type ContactMessageResponseStatus = typeof ContactMessageResponseStatus[keyof typeof ContactMessageResponseStatus];


export const ContactMessageResponseStatus = {
  PENDING: 'PENDING',
  HANDLED: 'HANDLED',
} as const;
