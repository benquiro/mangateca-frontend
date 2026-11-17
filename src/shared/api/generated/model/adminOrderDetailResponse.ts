import type { AdminOrderDetailResponseCancellationReason } from './adminOrderDetailResponseCancellationReason';
import type { AdminOrderDetailResponseStatus } from './adminOrderDetailResponseStatus';
import type { AdminStatusChangeResponse } from './adminStatusChangeResponse';
import type { OrderLineResponse } from './orderLineResponse';
import type { PaymentAttemptResponse } from './paymentAttemptResponse';
import type { RefundResponse } from './refundResponse';
import type { ShipmentCorrectionResponse } from './shipmentCorrectionResponse';
import type { ShipmentResponse } from './shipmentResponse';
import type { ShippingAddress } from './shippingAddress';

export interface AdminOrderDetailResponse {
  /** @nullable */
  cancellationReason?: AdminOrderDetailResponseCancellationReason;
  createdAt?: string;
  customerEmail?: string;
  customerId?: string;
  customerName?: string;
  customerOrderCount?: number;
  id?: string;
  /** En el orden del carrito. */
  lines?: OrderLineResponse[];
  /** Del más antiguo al más reciente. */
  paymentAttempts?: PaymentAttemptResponse[];
  paymentDeadline?: string;
  /** @minimum 1 */
  productsSubtotal?: number;
  /** Siempre presente; null si la orden no tiene reembolso. */
  refund?: RefundResponse | null;
  /** Solo en órdenes SHIPPED o DELIVERED despachadas desde 1.1.0; null en otro caso. */
  shipment?: ShipmentResponse | null;
  /** De la más antigua a la más reciente; vacía si no hubo correcciones. */
  shipmentCorrections?: ShipmentCorrectionResponse[];
  shippingAddress?: ShippingAddress;
  /**
     * Fijado al crear la orden; 0 en órdenes anteriores a 1.1.0.
     * @minimum 0
     */
  shippingCost?: number;
  status?: AdminOrderDetailResponseStatus;
  /** Del primer cambio (creación) al último, con autor y nota. */
  statusHistory?: AdminStatusChangeResponse[];
  /**
     * productsSubtotal + shippingCost; monto cobrado y reembolsado. Desde 1.1.0 incluye el envío.
     * @minimum 1
     */
  total?: number;
  totalQuantity?: number;
}
