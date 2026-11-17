import type { ListAdminCollectionsStatus } from './listAdminCollectionsStatus';

export type ListAdminCollectionsParams = {
  status?: ListAdminCollectionsStatus;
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
