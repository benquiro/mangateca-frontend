import type { AdminCollectionProductResponseStatus } from './adminCollectionProductResponseStatus';

/**
 * Producto de una colección con su estado de publicación (los no publicados no se muestran al público)
 */
export interface AdminCollectionProductResponse {
  coverUrl?: string;
  id?: string;
  status?: AdminCollectionProductResponseStatus;
  title?: string;
}
