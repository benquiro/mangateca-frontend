
export type ContactMessageSummaryResponseStatus = typeof ContactMessageSummaryResponseStatus[keyof typeof ContactMessageSummaryResponseStatus];


export const ContactMessageSummaryResponseStatus = {
  PENDING: 'PENDING',
  HANDLED: 'HANDLED',
} as const;
