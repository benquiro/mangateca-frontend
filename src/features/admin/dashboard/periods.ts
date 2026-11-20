export type PeriodKey = '7d' | '30d' | '12m'

export interface DateRange {
  /** `yyyy-MM-dd`, inclusive. */
  from: string
  to: string
}

export const PERIOD_OPTIONS = [
  { value: '7d', label: '7 días' },
  { value: '30d', label: '30 días' },
  { value: '12m', label: '12 meses' },
] as const satisfies readonly { value: PeriodKey; label: string }[]

/** What the change in each figure is compared with ("↗ 14 % vs. 30 días anteriores"). */
export const PERIOD_AGAINST: Record<PeriodKey, string> = {
  '7d': '7 días anteriores',
  '30d': '30 días anteriores',
  '12m': '12 meses anteriores',
}

const pad = (value: number) => String(value).padStart(2, '0')

/** The calendar day in the visitor's time zone, not the UTC one `toISOString` would give. */
function iso(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function addDays(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

/**
 * The dates of a period and of the one before it, for `GET /admin/reports/sales`. 7 and 30 days end
 * today and are grouped by day; 12 months start on the first day of the month eleven months back.
 */
export function periodRanges(key: PeriodKey, today = new Date()) {
  if (key === '12m') {
    const from = new Date(today.getFullYear(), today.getMonth() - 11, 1)
    const previousFrom = new Date(today.getFullYear(), today.getMonth() - 23, 1)
    return {
      groupBy: 'MONTH' as const,
      current: { from: iso(from), to: iso(today) },
      previous: { from: iso(previousFrom), to: iso(addDays(from, -1)) },
    }
  }
  const days = key === '7d' ? 7 : 30
  const from = addDays(today, -(days - 1))
  const previousTo = addDays(from, -1)
  return {
    groupBy: 'DAY' as const,
    current: { from: iso(from), to: iso(today) },
    previous: { from: iso(addDays(previousTo, -(days - 1))), to: iso(previousTo) },
  }
}

/** Whole-number change against the previous figure; `null` when there is no previous figure to compare. */
export function percentChange(now: number, before: number) {
  return before === 0 ? null : Math.round((now / before - 1) * 100)
}
