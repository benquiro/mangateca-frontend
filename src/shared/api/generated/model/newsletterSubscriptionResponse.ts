import type { NewsletterSubscriptionResponseStatus } from './newsletterSubscriptionResponseStatus';

export interface NewsletterSubscriptionResponse {
  /** @nullable */
  confirmedAt?: string | null;
  createdAt?: string;
  /** @nullable */
  email?: string | null;
  id?: string;
  status?: NewsletterSubscriptionResponseStatus;
  /** @nullable */
  unsubscribedAt?: string | null;
}
