import type { AdminCollectionResponseStatus } from './adminCollectionResponseStatus';

/**
 * Colección editorial en cualquier estado, sin su lista de productos
 */
export interface AdminCollectionResponse {
  createdAt?: string;
  /** @nullable */
  description?: string | null;
  id?: string;
  /** @nullable */
  imageUrl?: string | null;
  position?: number;
  slug?: string;
  status?: AdminCollectionResponseStatus;
  title?: string;
  updatedAt?: string;
}
