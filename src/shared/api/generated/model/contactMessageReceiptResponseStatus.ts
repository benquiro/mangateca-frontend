
export type ContactMessageReceiptResponseStatus = typeof ContactMessageReceiptResponseStatus[keyof typeof ContactMessageReceiptResponseStatus];


export const ContactMessageReceiptResponseStatus = {
  PENDING: 'PENDING',
  HANDLED: 'HANDLED',
} as const;
