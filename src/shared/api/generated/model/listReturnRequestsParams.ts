import type { ListReturnRequestsStatus } from './listReturnRequestsStatus';

export type ListReturnRequestsParams = {
  /** @nullable */
  status?: ListReturnRequestsStatus;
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
