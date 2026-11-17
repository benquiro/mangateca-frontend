import type { AdminOrderStatusRequestCarrier } from './adminOrderStatusRequestCarrier';
import type { AdminOrderStatusRequestExpectedStatus } from './adminOrderStatusRequestExpectedStatus';
import type { AdminOrderStatusRequestStatus } from './adminOrderStatusRequestStatus';

export interface AdminOrderStatusRequest {
  /**
     * Obligatorio con SHIPPED; con DELIVERED o CANCELLED => 400.
     * @pattern CHILEXPRESS|STARKEN|CORREOS_CHILE|BLUE_EXPRESS
     */
  carrier?: AdminOrderStatusRequestCarrier;
  /**
     * Obligatorio con CANCELLED: el estado que el administrador vio. Si no es el vigente => 409 `order-status-conflict`.
     * @pattern PENDING_PAYMENT|PAID
     */
  expectedStatus?: AdminOrderStatusRequestExpectedStatus;
  /**
     * Se recorta antes de validar. Obligatoria con CANCELLED; opcional con SHIPPED/DELIVERED. En blanco o de más de 500 caracteres => 400 en `note`. Visible para el cliente dueño.
     * @minLength 1
     * @maxLength 500
     */
  note?: string;
  /**
     * SHIPPED (desde PAID), DELIVERED (desde SHIPPED) o CANCELLED (desde PENDING_PAYMENT o PAID).
     * @pattern SHIPPED|DELIVERED|CANCELLED
     */
  status: AdminOrderStatusRequestStatus;
  /**
     * Se recorta antes de validar. Obligatorio con SHIPPED; con DELIVERED o CANCELLED => 400.
     * @pattern ^[A-Za-z0-9-]{4,40}$
     */
  trackingNumber?: string;
}
