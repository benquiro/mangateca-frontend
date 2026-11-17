import type { CartItemResponse } from './cartItemResponse';

/**
 * Carrito del cliente autenticado
 */
export interface CartResponse {
  /**
     * En el orden en que se agregó cada producto por primera vez.
     * @maxItems 50
     */
  items?: CartItemResponse[];
  /**
     * Cuánto falta para el envío gratis; 0 si ya se alcanzó.
     * @minimum 0
     */
  missingForFreeShipping?: number;
  /**
     * Suma de subtotales de las líneas AVAILABLE.
     * @minimum 0
     */
  productsSubtotal?: number;
  /**
     * Tarifa plana, o 0 si productsSubtotal >= umbral o no hay líneas disponibles.
     * @minimum 0
     */
  shippingCost?: number;
  /**
     * Total a pagar: productsSubtotal + shippingCost. Desde 1.1.0 incluye el envío.
     * @minimum 0
     */
  total?: number;
  /** Suma de cantidades de las líneas AVAILABLE. */
  totalQuantity?: number;
}
