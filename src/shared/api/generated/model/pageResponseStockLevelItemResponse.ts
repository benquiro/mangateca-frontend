import type { PageMetadata } from './pageMetadata';
import type { StockLevelItemResponse } from './stockLevelItemResponse';

export interface PageResponseStockLevelItemResponse {
  content?: StockLevelItemResponse[];
  page?: PageMetadata;
}
