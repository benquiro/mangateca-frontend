
export interface AdminCollectionProductsRequest {
  /**
     * Ids de producto en el orden de la colección (hasta 50, sin repetidos); `[]` la vacía
     * @minItems 0
     * @maxItems 50
     */
  productIds: string[];
}
