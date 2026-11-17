import type { ListNewsletterSubscriptionsStatus } from './listNewsletterSubscriptionsStatus';

export type ListNewsletterSubscriptionsParams = {
  /** @nullable */
  status?: ListNewsletterSubscriptionsStatus;
  /**
   * @minLength 0
   * @maxLength 254
   * @nullable
   */
  q?: string | null;
  /**
   * @minimum 0
   * @maximum 500
   */
  page?: number;
  /**
   * @minimum 1
   * @maximum 100
   */
  size?: number;
};
