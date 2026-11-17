import type { PageMetadata } from './pageMetadata';
import type { StockMovementResponse } from './stockMovementResponse';

export interface PageResponseStockMovementResponse {
  content?: StockMovementResponse[];
  page?: PageMetadata;
}
