
export type NewsletterSubscriptionResponseStatus = typeof NewsletterSubscriptionResponseStatus[keyof typeof NewsletterSubscriptionResponseStatus];


export const NewsletterSubscriptionResponseStatus = {
  PENDING: 'PENDING',
  ACTIVE: 'ACTIVE',
  UNSUBSCRIBED: 'UNSUBSCRIBED',
} as const;
