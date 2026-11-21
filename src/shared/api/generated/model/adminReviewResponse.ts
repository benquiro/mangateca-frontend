import type { AdminReviewResponseStatus } from './adminReviewResponseStatus';

export interface AdminReviewResponse {
  authorDisplayName?: string;
  authorId?: string;
  comment?: string;
  /** Portada actual del producto; se omite si el producto ya no existe. */
  coverUrl?: string;
  createdAt?: string;
  editedAt?: string;
  hiddenAt?: string;
  hiddenBy?: string;
  /** Correo del administrador que ocultó la reseña; se omite si no está oculta. */
  hiddenByEmail?: string;
  hiddenReason?: string;
  id?: string;
  productId?: string;
  productTitle?: string;
  rating?: number;
  status?: AdminReviewResponseStatus;
  title?: string;
}
