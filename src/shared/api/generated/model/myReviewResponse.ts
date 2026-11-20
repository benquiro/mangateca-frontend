import type { MyReviewResponseStatus } from './myReviewResponseStatus';

export interface MyReviewResponse {
  comment?: string;
  /** Portada actual del producto reseñado; ausente si el producto ya no existe. */
  coverUrl?: string;
  createdAt?: string;
  editedAt?: string;
  hiddenReason?: string;
  id?: string;
  productId?: string;
  productTitle?: string;
  rating?: number;
  status?: MyReviewResponseStatus;
  title?: string;
}
