
export type ContactMessageSummaryResponseSubject = typeof ContactMessageSummaryResponseSubject[keyof typeof ContactMessageSummaryResponseSubject];


export const ContactMessageSummaryResponseSubject = {
  ORDER: 'ORDER',
  SHIPPING: 'SHIPPING',
  RETURN: 'RETURN',
  PRODUCT: 'PRODUCT',
  ACCOUNT: 'ACCOUNT',
  OTHER: 'OTHER',
} as const;
