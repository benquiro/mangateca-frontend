import type { AdminProductSummaryResponseStatus } from './adminProductSummaryResponseStatus';
import type { AdminProductSummaryResponseType } from './adminProductSummaryResponseType';
import type { NamedResponse } from './namedResponse';
import type { OfferResponse } from './offerResponse';

export interface AdminProductSummaryResponse {
  authors?: NamedResponse[];
  coverUrl?: string;
  id?: string;
  offer?: OfferResponse | null;
  price?: number;
  publisher?: NamedResponse | null;
  series?: NamedResponse | null;
  status?: AdminProductSummaryResponseStatus;
  stockQuantity?: number;
  title?: string;
  type?: AdminProductSummaryResponseType;
  version?: number;
  /** @nullable */
  volumeNumber?: number | null;
}
