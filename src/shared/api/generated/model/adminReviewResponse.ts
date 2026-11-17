import type { AdminReviewResponseStatus } from './adminReviewResponseStatus';

export interface AdminReviewResponse {
  authorDisplayName?: string;
  authorId?: string;
  comment?: string;
  createdAt?: string;
  editedAt?: string;
  hiddenAt?: string;
  hiddenBy?: string;
  hiddenReason?: string;
  id?: string;
  productId?: string;
  productTitle?: string;
  rating?: number;
  status?: AdminReviewResponseStatus;
  title?: string;
}
