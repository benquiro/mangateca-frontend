import type { StockLevelItemResponseStatus } from './stockLevelItemResponseStatus';

export interface StockLevelItemResponse {
  /**
     * Instante del último movimiento registrado.
     * @nullable
     */
  lastMovementAt?: string | null;
  lowStock?: boolean;
  productId?: string;
  quantity?: number;
  status?: StockLevelItemResponseStatus;
  title?: string;
  version?: number;
}
