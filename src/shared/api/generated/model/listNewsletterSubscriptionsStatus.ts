
export type ListNewsletterSubscriptionsStatus = typeof ListNewsletterSubscriptionsStatus[keyof typeof ListNewsletterSubscriptionsStatus] | null;


export const ListNewsletterSubscriptionsStatus = {
  PENDING: 'PENDING',
  ACTIVE: 'ACTIVE',
  UNSUBSCRIBED: 'UNSUBSCRIBED',
} as const;
