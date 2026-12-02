import type { NamedResponse } from './namedResponse';
import type { OfferResponse } from './offerResponse';
import type { ProductSummaryResponseType } from './productSummaryResponseType';
import type { RatingOverviewResponse } from './ratingOverviewResponse';

export interface ProductSummaryResponse {
  /**
     * Instante en que el producto se publicó por primera vez en la tienda (fecha de alta).
     * @nullable
     */
  addedAt?: string | null;
  authors?: NamedResponse[];
  available?: boolean;
  coverUrl?: string;
  id?: string;
  /** Verdadero si quedan pocas unidades (hay stock, pero no más que el umbral de stock bajo). */
  lowStock?: boolean;
  offer?: OfferResponse | null;
  price?: number;
  /** Fecha de publicación (lanzamiento) del tomo; puede ser futura. */
  publicationDate?: string;
  rating?: RatingOverviewResponse;
  series?: NamedResponse | null;
  /**
     * Unidades disponibles; solo se informa con stock bajo, nulo en otro caso.
     * @nullable
     */
  stockQuantity?: number | null;
  title?: string;
  type?: ProductSummaryResponseType;
  /** @nullable */
  volumeNumber?: number | null;
}
