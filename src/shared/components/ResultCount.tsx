import { formatNumber } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'

/** "1.234 títulos" announced politely; `visuallyHidden` keeps it for screen readers only. */
export function ResultCount({
  total,
  visuallyHidden = false,
  className,
}: {
  total: number | undefined
  visuallyHidden?: boolean
  className?: string
}) {
  const text =
    total === undefined
      ? ''
      : total === 0
        ? 'Sin resultados'
        : `${formatNumber(total)} ${total === 1 ? 'título' : 'títulos'}`
  return (
    <p aria-live="polite" className={cn(visuallyHidden && 'sr-only', className)}>
      {text}
    </p>
  )
}
