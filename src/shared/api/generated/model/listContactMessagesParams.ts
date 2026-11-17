import type { ListContactMessagesStatus } from './listContactMessagesStatus';
import type { ListContactMessagesSubject } from './listContactMessagesSubject';

export type ListContactMessagesParams = {
  /** @nullable */
  status?: ListContactMessagesStatus;
  /** @nullable */
  subject?: ListContactMessagesSubject;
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
