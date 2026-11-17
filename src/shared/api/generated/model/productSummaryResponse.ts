import type { NamedResponse } from './namedResponse';
import type { OfferResponse } from './offerResponse';
import type { ProductSummaryResponseType } from './productSummaryResponseType';
import type { RatingOverviewResponse } from './ratingOverviewResponse';

export interface ProductSummaryResponse {
  authors?: NamedResponse[];
  available?: boolean;
  coverUrl?: string;
  id?: string;
  offer?: OfferResponse | null;
  price?: number;
  rating?: RatingOverviewResponse;
  series?: NamedResponse | null;
  title?: string;
  type?: ProductSummaryResponseType;
  /** @nullable */
  volumeNumber?: number | null;
}
