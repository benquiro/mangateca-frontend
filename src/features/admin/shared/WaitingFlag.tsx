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

/**
 * How long an order has waited ("Pagado hace 2 días"); amber with a clock after more than a day.
 * Without a `label` it reads "Hace 2 días"; with `lateOnly` it shows nothing until it is late.
 * `now` comes from the caller so every row of a list measures against the same instant.
 */
export function WaitingFlag({
  since,
  label,
  lateOnly,
  lowercase,
  lateAfter = DAY,
  className,
  now,
}: {
  since: string
  label?: string
  lateOnly?: boolean
  /** Without a `label`, reads "hace 2 días" so it can follow other text in the same sentence. */
  lowercase?: boolean
  /** Milliseconds of waiting after which it turns late; one day unless the caller says otherwise. */
  lateAfter?: number
  className?: string
  now: number
}) {
  const elapsed = now - new Date(since).getTime()
  const late = elapsed > lateAfter
  if (lateOnly && !late) return null
  const waiting = formatWaiting(elapsed)
  return (
    <span
      className={cn(
        late
          ? 'inline-flex items-center gap-1 font-semibold text-warning'
          : 'text-muted-foreground',
        className,
      )}
    >
      {late && <Clock aria-hidden="true" className="size-3.5" />}
      {label
        ? `${label} ${waiting}`
        : lowercase
          ? waiting
          : waiting.charAt(0).toUpperCase() + waiting.slice(1)}
    </span>
  )
}
