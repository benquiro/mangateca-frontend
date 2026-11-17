
export interface ReturnRequestLineResponse {
  orderLineId?: string;
  productId?: string;
  /** @minimum 1 */
  quantity?: number;
  title?: string;
  /** Precio al crear la orden, en CLP. */
  unitPrice?: number;
}
