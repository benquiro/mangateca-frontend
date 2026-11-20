import { ArrowDownRight, ArrowUpRight } from 'lucide-react'

import { cn } from '@/shared/lib/utils'

interface StatCardProps {
  label: string
  value: string
  /** Percentage against the previous period; `null` or none when there is nothing to compare with. */
  change?: number | null
  /** What `change` is compared with, for example "30 días anteriores". */
  against?: string
  /** Colours the figure: red for what ran out, amber for what is running low. */
  tone?: 'error' | 'warning'
  /** A line under the figure, for example "5 unidades o menos". */
  note?: string
}

/** Figure tile (prototype `tile`, 16-admin-panel.html:428): label, the number and its change. */
export function StatCard({ label, value, change, against, tone, note }: StatCardProps) {
  const up = change != null && change >= 0
  const Arrow = up ? ArrowUpRight : ArrowDownRight

  return (
    <div className="rounded-2xl bg-card p-5 shadow-border">
      <p className="text-[0.8125rem] font-semibold text-muted-foreground">{label}</p>
      <p
        className={cn(
          'mt-1.5 text-[1.75rem] leading-none font-extrabold tracking-tight tabular-nums',
          tone === 'error' && 'text-inline-error',
          tone === 'warning' && 'text-inline-warning',
        )}
      >
        {value}
      </p>
      {note && <p className="mt-2 text-xs text-muted-foreground">{note}</p>}
      {change != null && (
        <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
          <span
            className={cn(
              'inline-flex items-center gap-0.5 font-bold',
              up ? 'text-trend-up' : 'text-trend-down',
            )}
          >
            <Arrow aria-hidden="true" className="size-3.5" />
            <span className="sr-only">{up ? 'Sube' : 'Baja'}</span>
            {Math.abs(change)} %
          </span>
          {against && `vs. ${against}`}
        </p>
      )}
    </div>
  )
}
