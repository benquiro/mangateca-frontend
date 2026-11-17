import type { ContactMessageSummaryResponseStatus } from './contactMessageSummaryResponseStatus';
import type { ContactMessageSummaryResponseSubject } from './contactMessageSummaryResponseSubject';

export interface ContactMessageSummaryResponse {
  createdAt?: string;
  email?: string;
  /** @nullable */
  handledAt?: string | null;
  id?: string;
  name?: string;
  /** @nullable */
  orderId?: string | null;
  /** @nullable */
  productId?: string | null;
  status?: ContactMessageSummaryResponseStatus;
  subject?: ContactMessageSummaryResponseSubject;
  /**
     * Cuenta del remitente; `null` si escribió sin sesión.
     * @nullable
     */
  userId?: string | null;
}
