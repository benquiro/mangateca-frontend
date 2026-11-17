import type { ProductSummaryResponse } from './productSummaryResponse';

/**
 * Colección editorial publicada con sus productos publicados, en el orden fijado
 */
export interface CollectionResponse {
  /** @nullable */
  description?: string | null;
  /**
     * Imagen https
     * @nullable
     */
  imageUrl?: string | null;
  position?: number;
  /** Productos publicados (hasta 50), en el orden de la colección; el mismo resumen que `listProducts` */
  products?: ProductSummaryResponse[];
  /** Identificador legible, único */
  slug?: string;
  title?: string;
}
