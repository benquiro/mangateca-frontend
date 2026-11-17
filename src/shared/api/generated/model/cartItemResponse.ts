import type { CartItemResponseStatus } from './cartItemResponseStatus';

/**
 * Línea del carrito con precio vigente
 */
export interface CartItemResponse {
  coverUrl?: string;
  productId?: string;
  /**
     * @minimum 1
     * @maximum 10
     */
  quantity?: number;
  status?: CartItemResponseStatus;
  /** unitPrice x quantity. Ausente si `status` = UNAVAILABLE. */
  subtotal?: number;
  title?: string;
  /** Precio vigente en CLP. Ausente si `status` = UNAVAILABLE. */
  unitPrice?: number;
}
