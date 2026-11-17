import type { StarCount } from './starCount';

export interface RatingSummaryResponse {
  average?: number;
  count?: number;
  distribution?: StarCount[];
}
