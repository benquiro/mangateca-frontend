import type { OrderSummaryResponseStatus } from './orderSummaryResponseStatus';

export interface OrderSummaryResponse {
  createdAt?: string;
  id?: string;
  /** @minimum 1 */
  productsSubtotal?: number;
  /**
     * Fijado al crear la orden; 0 en órdenes anteriores a 1.1.0.
     * @minimum 0
     */
  shippingCost?: number;
  status?: OrderSummaryResponseStatus;
  /**
     * productsSubtotal + shippingCost; monto cobrado y reembolsado. Desde 1.1.0 incluye el envío.
     * @minimum 1
     */
  total?: number;
  totalQuantity?: number;
}
