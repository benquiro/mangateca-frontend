import type { ContactMessageReceiptResponseStatus } from './contactMessageReceiptResponseStatus';

export interface ContactMessageReceiptResponse {
  createdAt?: string;
  id?: string;
  status?: ContactMessageReceiptResponseStatus;
}
