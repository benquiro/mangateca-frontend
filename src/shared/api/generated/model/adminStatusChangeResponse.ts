import type { AdminStatusChangeResponseCancellationReason } from './adminStatusChangeResponseCancellationReason';
import type { AdminStatusChangeResponseStatus } from './adminStatusChangeResponseStatus';

export interface AdminStatusChangeResponse {
  /**
     * Correo del administrador autor al momento del cambio; null si no lo hizo un administrador.
     * @nullable
     */
  adminEmail?: string | null;
  /** @nullable */
  cancellationReason?: AdminStatusChangeResponseCancellationReason;
  changedAt?: string;
  /**
     * Nota del administrador; null en los cambios del cliente, del sistema o sin nota.
     * @maxLength 500
     * @nullable
     */
  note?: string | null;
  status?: AdminStatusChangeResponseStatus;
}
