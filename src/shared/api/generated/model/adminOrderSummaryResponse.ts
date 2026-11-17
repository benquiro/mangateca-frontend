import type { AdminOrderSummaryResponseCancellationReason } from './adminOrderSummaryResponseCancellationReason';
import type { AdminOrderSummaryResponseStatus } from './adminOrderSummaryResponseStatus';

export interface AdminOrderSummaryResponse {
  /** @nullable */
  cancellationReason?: AdminOrderSummaryResponseCancellationReason;
  createdAt?: string;
  /** Correo del cliente al crear la orden. */
  customerEmail?: string;
  customerId?: string;
  customerName?: string;
  id?: string;
  /** @minimum 1 */
  productsSubtotal?: number;
  /**
     * Fijado al crear la orden; 0 en órdenes anteriores a 1.1.0.
     * @minimum 0
     */
  shippingCost?: number;
  status?: AdminOrderSummaryResponseStatus;
  /**
     * productsSubtotal + shippingCost; monto cobrado y reembolsado. Desde 1.1.0 incluye el envío.
     * @minimum 1
     */
  total?: number;
  totalQuantity?: number;
}
