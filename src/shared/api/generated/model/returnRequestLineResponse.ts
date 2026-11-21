
export interface ReturnRequestLineResponse {
  /**
     * Portada actual del producto; nula si ya no existe.
     * @nullable
     */
  coverUrl?: string | null;
  orderLineId?: string;
  productId?: string;
  /** @minimum 1 */
  quantity?: number;
  title?: string;
  /** Precio al crear la orden, en CLP. */
  unitPrice?: number;
}
