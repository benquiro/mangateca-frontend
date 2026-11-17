import type { StockMovementResponse } from './stockMovementResponse';
import type { StockResponse } from './stockResponse';

export interface StockAdjustmentResponse {
  movement?: StockMovementResponse;
  stock?: StockResponse;
}
