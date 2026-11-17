import type { GetProductFacetsType } from './getProductFacetsType';

export type GetProductFacetsParams = {
  /**
   * Texto literal de búsqueda, de hasta 100 caracteres; en blanco se ignora. Misma semántica que en `listProducts`.
   * @minLength 0
   * @maxLength 100
   * @nullable
   */
  q?: string | null;
  /** @nullable */
  type?: GetProductFacetsType;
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
  /**
   * Fecha de publicación mínima, inclusiva (ISO `yyyy-MM-dd`); no puede ser posterior a `publishedTo`.
   * @nullable
   */
  publishedFrom?: string | null;
  /**
   * Fecha de publicación máxima, inclusiva (ISO `yyyy-MM-dd`).
   * @nullable
   */
  publishedTo?: string | null;
  /**
   * `true` cuenta solo productos con stock; `false` o ausente no filtra.
   * @nullable
   */
  available?: boolean | null;
  /**
   * `true` cuenta solo productos con una oferta vigente; `false` o ausente no filtra.
   * @nullable
   */
  onSale?: boolean | null;
};
