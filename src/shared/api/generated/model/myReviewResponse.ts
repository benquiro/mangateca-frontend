import type { MyReviewResponseStatus } from './myReviewResponseStatus';

export interface MyReviewResponse {
  comment?: string;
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
