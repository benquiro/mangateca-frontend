import type { AdminCollectionDetailResponseStatus } from './adminCollectionDetailResponseStatus';
import type { AdminCollectionProductResponse } from './adminCollectionProductResponse';

/**
 * Colección editorial en cualquier estado con todos sus productos, publicados o no
 */
export interface AdminCollectionDetailResponse {
  createdAt?: string;
  /** @nullable */
  description?: string | null;
  id?: string;
  /** @nullable */
  imageUrl?: string | null;
  position?: number;
  products?: AdminCollectionProductResponse[];
  slug?: string;
  status?: AdminCollectionDetailResponseStatus;
  title?: string;
  updatedAt?: string;
}
