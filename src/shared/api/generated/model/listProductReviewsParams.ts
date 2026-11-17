import type { ListProductReviewsSort } from './listProductReviewsSort';

export type ListProductReviewsParams = {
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
  /** @pattern ^(createdAt,desc|rating,desc|rating,asc)$ */
  sort?: ListProductReviewsSort;
};
