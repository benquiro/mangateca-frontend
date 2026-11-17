import type { OrderDetailResponseCancellationReason } from './orderDetailResponseCancellationReason';
import type { OrderDetailResponseStatus } from './orderDetailResponseStatus';
import type { OrderLineResponse } from './orderLineResponse';
import type { PaymentAttemptResponse } from './paymentAttemptResponse';
import type { RefundResponse } from './refundResponse';
import type { ReturnRequestResponse } from './returnRequestResponse';
import type { ShipmentResponse } from './shipmentResponse';
import type { ShippingAddress } from './shippingAddress';
import type { StatusChangeResponse } from './statusChangeResponse';

export interface OrderDetailResponse {
  /** @nullable */
  cancellationReason?: OrderDetailResponseCancellationReason;
  createdAt?: string;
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
  /** Solicitudes de devolución de la orden, de la más antigua a la más reciente (feature 034); vacía si no hay. */
  returnRequests?: ReturnRequestResponse[];
  /** Solo en órdenes SHIPPED o DELIVERED despachadas desde 1.1.0; null en otro caso. */
  shipment?: ShipmentResponse | null;
  shippingAddress?: ShippingAddress;
  /**
     * Fijado al crear la orden; 0 en órdenes anteriores a 1.1.0.
     * @minimum 0
     */
  shippingCost?: number;
  status?: OrderDetailResponseStatus;
  /** Del primer cambio (creación) al último. */
  statusHistory?: StatusChangeResponse[];
  /**
     * productsSubtotal + shippingCost; monto cobrado y reembolsado. Desde 1.1.0 incluye el envío.
     * @minimum 1
     */
  total?: number;
  totalQuantity?: number;
}
