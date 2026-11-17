
/**
 * Producto y unidades a agregar
 */
export interface AddCartItemRequest {
  productId: string;
  /**
     * Unidades a sumar a la línea del producto.
     * @minimum 1
     * @maximum 10
     */
  quantity: number;
}
