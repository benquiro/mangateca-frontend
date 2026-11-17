import type { ShippingAddress } from './shippingAddress';

export interface PlaceOrderRequest {
  /**
     * Total a pagar que el cliente vio en el carrito (productos + envío, CLP).
     * @minimum 0
     */
  expectedTotal: number;
  shippingAddress: ShippingAddress;
}
