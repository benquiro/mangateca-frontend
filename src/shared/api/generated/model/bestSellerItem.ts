
export interface BestSellerItem {
  amount: number;
  /**
     * Portada actual del producto; nula si ya no existe.
     * @nullable
     */
  coverUrl?: string | null;
  productId: string;
  title: string;
  units: number;
}
