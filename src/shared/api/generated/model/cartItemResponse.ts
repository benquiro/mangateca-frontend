import type { CartItemResponseStatus } from './cartItemResponseStatus';
import type { CreditResponse } from './creditResponse';

/**
 * Línea del carrito con precio vigente
 */
export interface CartItemResponse {
  authors?: CreditResponse[];
  coverUrl?: string;
  productId?: string;
  publisher?: CreditResponse | null;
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
