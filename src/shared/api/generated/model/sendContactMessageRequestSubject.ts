
export type SendContactMessageRequestSubject = typeof SendContactMessageRequestSubject[keyof typeof SendContactMessageRequestSubject];


export const SendContactMessageRequestSubject = {
  ORDER: 'ORDER',
  SHIPPING: 'SHIPPING',
  RETURN: 'RETURN',
  PRODUCT: 'PRODUCT',
  ACCOUNT: 'ACCOUNT',
  OTHER: 'OTHER',
} as const;
