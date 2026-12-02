import type { AdminListReviewsStatus } from './adminListReviewsStatus';

export type AdminListReviewsParams = {
  /** @nullable */
  productId?: string | null;
  /** @nullable */
  status?: AdminListReviewsStatus;
  /**
   * Solo las reseñas de esta cuenta.
   * @nullable
   */
  userId?: string | null;
  /**
   * @minimum 1
   * @maximum 5
   * @nullable
   */
  rating?: number | null;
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
