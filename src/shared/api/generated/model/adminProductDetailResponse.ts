import type { AdminProductDetailResponseAuthorRoles } from './adminProductDetailResponseAuthorRoles';
import type { AdminProductDetailResponseStatus } from './adminProductDetailResponseStatus';
import type { AdminProductDetailResponseType } from './adminProductDetailResponseType';
import type { NamedResponse } from './namedResponse';
import type { OfferResponse } from './offerResponse';
import type { ProductImageResponse } from './productImageResponse';

export interface AdminProductDetailResponse {
  /** Papel de los autores por id de autor; los autores sin entrada no tienen rol. */
  authorRoles?: AdminProductDetailResponseAuthorRoles;
  authors?: NamedResponse[];
  coverUrl?: string;
  createdAt?: string;
  /** @nullable */
  firstPublishedAt?: string | null;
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
  series?: NamedResponse | null;
  status?: AdminProductDetailResponseStatus;
  synopsis?: string;
  title?: string;
  type?: AdminProductDetailResponseType;
  updatedAt?: string;
  version?: number;
  /** @nullable */
  volumeNumber?: number | null;
}
