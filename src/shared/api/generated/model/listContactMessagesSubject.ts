
export type ListContactMessagesSubject = typeof ListContactMessagesSubject[keyof typeof ListContactMessagesSubject] | null;


export const ListContactMessagesSubject = {
  ORDER: 'ORDER',
  SHIPPING: 'SHIPPING',
  RETURN: 'RETURN',
  PRODUCT: 'PRODUCT',
  ACCOUNT: 'ACCOUNT',
  OTHER: 'OTHER',
} as const;
