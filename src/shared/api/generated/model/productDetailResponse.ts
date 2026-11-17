import type { NamedResponse } from './namedResponse';
import type { OfferResponse } from './offerResponse';
import type { ProductDetailResponseType } from './productDetailResponseType';
import type { ProductImageResponse } from './productImageResponse';
import type { RatingSummaryResponse } from './ratingSummaryResponse';

export interface ProductDetailResponse {
  authors?: NamedResponse[];
  coverUrl?: string;
  genres?: NamedResponse[];
  id?: string;
  images?: ProductImageResponse[];
  /** @nullable */
  isbn?: string | null;
  language?: string;
  offer?: OfferResponse | null;
  pageCount?: number;
  price?: number;
  publicationDate?: string;
  publisher?: NamedResponse;
  rating?: RatingSummaryResponse;
  series?: NamedResponse | null;
  synopsis?: string;
  title?: string;
  type?: ProductDetailResponseType;
  /** @nullable */
  volumeNumber?: number | null;
}
