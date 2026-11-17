
export type ContactMessageResponseSubject = typeof ContactMessageResponseSubject[keyof typeof ContactMessageResponseSubject];


export const ContactMessageResponseSubject = {
  ORDER: 'ORDER',
  SHIPPING: 'SHIPPING',
  RETURN: 'RETURN',
  PRODUCT: 'PRODUCT',
  ACCOUNT: 'ACCOUNT',
  OTHER: 'OTHER',
} as const;
