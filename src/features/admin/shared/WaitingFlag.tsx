import { Clock } from 'lucide-react'

import { pluralize } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'

const HOUR = 3_600_000
const DAY = 24 * HOUR

/** `hace 42 min`, `hace 20 h`, `hace 2 días`. */
function formatWaiting(elapsed: number) {
  if (elapsed < HOUR) return `hace ${Math.max(1, Math.floor(elapsed / 60_000))} min`
  if (elapsed < DAY) return `hace ${Math.floor(elapsed / HOUR)} h`
  return `hace ${pluralize(Math.floor(elapsed / DAY), 'día', 'días')}`
}

/** How long an order has waited ("Pagado hace 2 días"); amber with a clock after more than a day. */
/** `now` comes from the caller so every row of a list measures against the same instant. */
export function WaitingFlag({ since, label, now }: { since: string; label: string; now: number }) {
  const elapsed = now - new Date(since).getTime()
  const late = elapsed > DAY
  return (
    <span
      className={cn(
        late
          ? 'inline-flex items-center gap-1 font-semibold text-warning'
          : 'text-muted-foreground',
      )}
    >
      {late && <Clock aria-hidden="true" className="size-3.5" />}
      {label} {formatWaiting(elapsed)}
    </span>
  )
}
