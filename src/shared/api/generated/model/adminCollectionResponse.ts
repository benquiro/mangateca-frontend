import type { AdminCollectionResponseStatus } from './adminCollectionResponseStatus';

/**
 * Colección editorial en cualquier estado, sin su lista de productos
 */
export interface AdminCollectionResponse {
  /** Portadas de los primeros productos, en el orden fijado (hasta 2). */
  coverUrls?: string[];
  createdAt?: string;
  /** @nullable */
  description?: string | null;
  id?: string;
  /** @nullable */
  imageUrl?: string | null;
  position?: number;
  /** Productos de la colección, de cualquier estado de publicación. */
  productCount?: number;
  slug?: string;
  status?: AdminCollectionResponseStatus;
  title?: string;
  updatedAt?: string;
}
