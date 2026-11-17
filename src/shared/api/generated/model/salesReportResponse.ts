import type { SalesInterval } from './salesInterval';
import type { SalesReportResponseGroupBy } from './salesReportResponseGroupBy';
import type { SalesTotals } from './salesTotals';

export interface SalesReportResponse {
  from: string;
  groupBy: SalesReportResponseGroupBy;
  intervals: SalesInterval[];
  to: string;
  totals: SalesTotals;
}
