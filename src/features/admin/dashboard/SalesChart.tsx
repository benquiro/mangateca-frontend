import { useId, useState } from 'react'

import type { SalesInterval, SalesReportResponse } from '@/shared/api/generated/model'
import { formatClp, formatClpCompact, formatNumber } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'

const TICKS = [0, 0.25, 0.5, 0.75, 1]

const dayLong = new Intl.DateTimeFormat('es-CL', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})
const monthLong = new Intl.DateTimeFormat('es-CL', { month: 'long', year: 'numeric' })
const dayShort = new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'short' })
const monthShort = new Intl.DateTimeFormat('es-CL', { month: 'short' })

/** `2026-11-16` as a local calendar day (a bare ISO date would be read as UTC and shift a day back). */
const asDate = (day: string) => new Date(`${day}T00:00:00`)

/** The smallest "round" figure that contains `value`, so the axis ends on a readable number. */
function niceMax(value: number) {
  const magnitude = 10 ** Math.floor(Math.log10(value))
  return [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((step) => step * magnitude).find((m) => m >= value)!
}

interface SalesChartProps {
  report: SalesReportResponse
  /** The chosen period as the control names it: "30 días". */
  periodLabel: string
}

/**
 * Sales of the period in columns (prototype `chart`, 16-admin-panel.html:433), or as a table for
 * whoever cannot use the chart. Drawn with CSS: the columns scale to any width with no measuring.
 */
export function SalesChart({ report, periodLabel }: SalesChartProps) {
  const [asTable, setAsTable] = useState(false)
  const titleId = useId()
  const monthly = report.groupBy === 'MONTH'
  const title = `Ventas por ${monthly ? 'mes' : 'día'}`
  const empty = report.totals.amount === 0 || report.intervals.length === 0

  return (
    <section aria-labelledby={titleId} className="mt-4 rounded-2xl bg-card p-5 shadow-border">
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <h2 id={titleId} className="text-base font-bold">
            {title}
          </h2>
          <p className="mt-0.5 text-[0.8125rem] text-muted-foreground">
            Últimos {periodLabel}, en pesos con IVA
          </p>
        </div>
        {!empty && (
          <button
            type="button"
            aria-expanded={asTable}
            onClick={() => setAsTable((value) => !value)}
            className="rounded-sm text-[0.8125rem] font-semibold text-brand-ink underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {asTable ? 'Ver gráfico' : 'Ver como tabla'}
          </button>
        )}
      </div>
      {empty ? (
        <p className="mt-6 text-sm text-muted-foreground">Sin ventas en este periodo.</p>
      ) : asTable ? (
        <SalesTable report={report} titleId={titleId} title={title} />
      ) : (
        <Columns report={report} periodLabel={periodLabel} title={title} />
      )}
    </section>
  )
}

function longLabel(interval: SalesInterval, monthly: boolean) {
  return (monthly ? monthLong : dayLong).format(asDate(interval.start))
}

function Columns({
  report,
  periodLabel,
  title,
}: {
  report: SalesReportResponse
  periodLabel: string
  title: string
}) {
  const [active, setActive] = useState<number | null>(null)
  const { intervals } = report
  const monthly = report.groupBy === 'MONTH'
  const count = intervals.length
  const max = niceMax(Math.max(...intervals.map((interval) => interval.amount)))
  // A label under every month, and under every fifth day when there are many.
  const every = monthly || count <= 10 ? 1 : 5
  const shown = active === null ? null : intervals[active]

  return (
    <div
      role="img"
      aria-label={`${title}, últimos ${periodLabel}. Total ${formatClp(report.totals.amount)}. Detalle en la tabla.`}
      className="mt-5 grid grid-cols-[4rem_minmax(0,1fr)] pt-3"
      onMouseLeave={() => setActive(null)}
    >
      <div className="relative h-[200px]">
        {TICKS.map((tick) => (
          <span
            key={tick}
            style={{ bottom: `${tick * 100}%` }}
            className="absolute end-2.5 translate-y-1/2 text-[0.6875rem] text-muted-foreground tabular-nums"
          >
            {formatClpCompact(tick * max)}
          </span>
        ))}
      </div>
      <div className="relative h-[200px]">
        {TICKS.map((tick) => (
          <div
            key={tick}
            style={{ bottom: `${tick * 100}%` }}
            className="absolute inset-x-0 border-t"
          />
        ))}
        <div className="absolute inset-0 flex">
          {intervals.map((interval, index) => (
            <div
              key={interval.start}
              data-testid="sales-column"
              onMouseEnter={() => setActive(index)}
              className="relative flex flex-1 items-end justify-center"
            >
              <div
                data-testid="sales-bar"
                style={{ height: `${(interval.amount / max) * 100}%` }}
                className={cn(
                  'w-[calc(100%-2px)] max-w-6 min-w-1 rounded-t-[4px] bg-chart transition-opacity duration-150',
                  active !== null && active !== index && 'opacity-45',
                )}
              />
            </div>
          ))}
        </div>
        {shown && (
          <div
            aria-hidden="true"
            style={{
              left: `clamp(0px, calc(${((active! + 0.5) / count) * 100}% - 6rem), calc(100% - 12rem))`,
              top: `max(0px, calc(${100 - (shown.amount / max) * 100}% - 6rem))`,
            }}
            className="pointer-events-none absolute z-10 w-48 rounded-lg bg-card p-3 text-[0.8125rem] shadow-lift motion-safe:animate-enter"
          >
            <p className="font-semibold first-letter:uppercase">{longLabel(shown, monthly)}</p>
            <p className="mt-1 text-base font-extrabold tabular-nums">{formatClp(shown.amount)}</p>
            <p className="text-muted-foreground tabular-nums">
              {formatNumber(shown.orders)} pedidos · {formatNumber(shown.units)} unidades
            </p>
          </div>
        )}
      </div>
      <div className="col-start-2 flex h-7 pt-2">
        {intervals.map((interval, index) => (
          <div
            key={interval.start}
            className="flex-1 text-center text-[0.6875rem] whitespace-nowrap text-muted-foreground"
          >
            {(count - 1 - index) % every === 0 &&
              (monthly ? monthShort : dayShort)
                .format(asDate(interval.start))
                .replace('.', '')}
          </div>
        ))}
      </div>
    </div>
  )
}

function SalesTable({
  report,
  titleId,
  title,
}: {
  report: SalesReportResponse
  titleId: string
  title: string
}) {
  const monthly = report.groupBy === 'MONTH'
  return (
    <div
      role="region"
      tabIndex={0}
      aria-label={`Detalle de ${title.toLowerCase()}`}
      className="mt-4 max-h-80 overflow-auto rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <table aria-labelledby={titleId} className="w-full text-[0.8125rem]">
        <thead className="text-xs text-muted-foreground">
          <tr className="border-b">
            <th scope="col" className="py-2.5 text-start font-semibold">
              {monthly ? 'Mes' : 'Día'}
            </th>
            <th scope="col" className="py-2.5 text-end font-semibold">
              Pedidos
            </th>
            <th scope="col" className="py-2.5 text-end font-semibold">
              Unidades
            </th>
            <th scope="col" className="py-2.5 text-end font-semibold">
              Ventas
            </th>
          </tr>
        </thead>
        <tbody className="divide-y tabular-nums">
          {[...report.intervals].reverse().map((interval) => (
            <tr key={interval.start}>
              <td className="py-2.5 first-letter:uppercase">{longLabel(interval, monthly)}</td>
              <td className="py-2.5 text-end">{formatNumber(interval.orders)}</td>
              <td className="py-2.5 text-end">{formatNumber(interval.units)}</td>
              <td className="py-2.5 text-end font-semibold">{formatClp(interval.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
