import type { ContactMessageResponseStatus } from './contactMessageResponseStatus';
import type { ContactMessageResponseSubject } from './contactMessageResponseSubject';

export interface ContactMessageResponse {
  createdAt?: string;
  email?: string;
  /** @nullable */
  handledAt?: string | null;
  id?: string;
  message?: string;
  name?: string;
  /** @nullable */
  orderId?: string | null;
  /** @nullable */
  productId?: string | null;
  status?: ContactMessageResponseStatus;
  subject?: ContactMessageResponseSubject;
  /**
     * Cuenta del remitente; `null` si escribió sin sesión.
     * @nullable
     */
  userId?: string | null;
}
