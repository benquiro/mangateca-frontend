import type { StatusChangeResponseCancellationReason } from './statusChangeResponseCancellationReason';
import type { StatusChangeResponseStatus } from './statusChangeResponseStatus';

export interface StatusChangeResponse {
  /** @nullable */
  cancellationReason?: StatusChangeResponseCancellationReason;
  changedAt?: string;
  /**
     * Nota del administrador; null en los cambios del cliente, del sistema o sin nota.
     * @maxLength 500
     * @nullable
     */
  note?: string | null;
  status?: StatusChangeResponseStatus;
}
