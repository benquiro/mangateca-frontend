import type { ListStockLevelsStatus } from './listStockLevelsStatus';

export type ListStockLevelsParams = {
  /** @nullable */
  lowStock?: boolean | null;
  /** @nullable */
  status?: ListStockLevelsStatus;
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
