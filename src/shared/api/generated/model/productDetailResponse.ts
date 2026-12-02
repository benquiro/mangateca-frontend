import type { AuthorCreditResponse } from './authorCreditResponse';
import type { NamedResponse } from './namedResponse';
import type { OfferResponse } from './offerResponse';
import type { ProductDetailResponseType } from './productDetailResponseType';
import type { ProductImageResponse } from './productImageResponse';
import type { RatingSummaryResponse } from './ratingSummaryResponse';
import type { SeriesReferenceResponse } from './seriesReferenceResponse';

export interface ProductDetailResponse {
  authors?: AuthorCreditResponse[];
  available?: boolean;
  coverUrl?: string;
  genres?: NamedResponse[];
  id?: string;
  images?: ProductImageResponse[];
  /** @nullable */
  isbn?: string | null;
  language?: string;
  /** Verdadero si quedan pocas unidades (hay stock, pero no más que el umbral de stock bajo). */
  lowStock?: boolean;
  offer?: OfferResponse | null;
  pageCount?: number;
  price?: number;
  publicationDate?: string;
  publisher?: NamedResponse;
  rating?: RatingSummaryResponse;
  series?: SeriesReferenceResponse | null;
  /**
     * Unidades disponibles; solo se informa con stock bajo, nulo en otro caso.
     * @nullable
     */
  stockQuantity?: number | null;
  synopsis?: string;
  title?: string;
  type?: ProductDetailResponseType;
  /** @nullable */
  volumeNumber?: number | null;
}
