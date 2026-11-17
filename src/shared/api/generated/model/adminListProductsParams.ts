import type { AdminListProductsStatus } from './adminListProductsStatus';
import type { AdminListProductsType } from './adminListProductsType';

export type AdminListProductsParams = {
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
  /**
   * `relevance` (o `relevance,desc`), `title`, `price`, `publicationDate`, `createdAt`, `stock` o `status` (con `,asc` o `,desc`; ascendente por defecto), o `bestSelling` / `rating` (con `,desc` opcional). Sin `sort`, conserva `createdAt,desc`.
   * @nullable
   * @pattern ^((title|price|publicationDate|createdAt|stock|status)(,(asc|desc))?|relevance(,desc)?|bestSelling(,desc)?|rating(,desc)?)$
   */
  sort?: string | null;
  /**
   * @minLength 0
   * @maxLength 100
   * @nullable
   */
  q?: string | null;
  /** @nullable */
  type?: AdminListProductsType;
  /** @nullable */
  genreId?: string | null;
  /** @nullable */
  authorId?: string | null;
  /** @nullable */
  publisherId?: string | null;
  /** @nullable */
  seriesId?: string | null;
  /**
   * @exclusiveMinimum 0
   * @nullable
   */
  minPrice?: number | null;
  /**
   * @exclusiveMinimum 0
   * @nullable
   */
  maxPrice?: number | null;
  /** @nullable */
  publishedFrom?: string | null;
  /** @nullable */
  publishedTo?: string | null;
  /** @nullable */
  available?: boolean | null;
  /** @nullable */
  onSale?: boolean | null;
  /** @nullable */
  status?: AdminListProductsStatus;
};
