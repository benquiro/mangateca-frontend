import type { NewsletterSubscriptionResponse } from './newsletterSubscriptionResponse';
import type { PageMetadata } from './pageMetadata';

export interface PageResponseNewsletterSubscriptionResponse {
  content?: NewsletterSubscriptionResponse[];
  page?: PageMetadata;
}
