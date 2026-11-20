import { pluralize } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'

/** Stock pill (prototype `.stock-pill`): red "Agotado" at zero, amber "3 unidades" otherwise (or `label`). */
export function StockLevelBadge({ quantity, label }: { quantity: number; label?: string }) {
  const out = quantity <= 0
  return (
    <span
      className={cn(
        'inline-flex h-6 shrink-0 items-center rounded-full px-2 text-xs font-bold whitespace-nowrap tabular-nums',
        out ? 'bg-notice-error-bg text-inline-error' : 'bg-notice-warning-bg text-inline-warning',
      )}
    >
      {out ? 'Agotado' : (label ?? pluralize(quantity, 'unidad', 'unidades'))}
    </span>
  )
}
