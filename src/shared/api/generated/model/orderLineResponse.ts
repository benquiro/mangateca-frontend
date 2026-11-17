
export interface OrderLineResponse {
  /**
     * Portada actual del producto; `null` si el producto ya no existe. No se congela con la orden.
     * @nullable
     */
  coverUrl?: string | null;
  /** Identificador de la línea; es el `orderLineId` de las solicitudes de devolución. */
  id?: string;
  productId?: string;
  /**
     * @minimum 1
     * @maximum 10
     */
  quantity?: number;
  subtotal?: number;
  /** Título al crear la orden. */
  title?: string;
  /** Precio al crear la orden. */
  unitPrice?: number;
}
