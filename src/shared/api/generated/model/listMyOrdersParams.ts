import type { ListMyOrdersStatus } from './listMyOrdersStatus';

export type ListMyOrdersParams = {
  /** @nullable */
  status?: ListMyOrdersStatus;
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
