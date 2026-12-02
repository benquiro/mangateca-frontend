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
  /**
   * Solo las reseñas con esa cantidad de estrellas.
   * @minimum 1
   * @maximum 5
   * @nullable
   */
  rating?: number | null;
};
