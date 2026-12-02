
export interface LowStockProductItem {
  coverUrl: string;
  /**
     * Instante del último movimiento registrado.
     * @nullable
     */
  lastMovementAt?: string | null;
  productId: string;
  quantity: number;
  title: string;
}
