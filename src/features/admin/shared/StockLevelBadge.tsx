import { pluralize } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'

/** Stock pill (prototype `.stock-pill`): red "Agotado" at zero, amber "3 unidades" otherwise. */
export function StockLevelBadge({ quantity }: { quantity: number }) {
  const out = quantity <= 0
  return (
    <span
      className={cn(
        'inline-flex h-6 shrink-0 items-center rounded-full px-2 text-xs font-bold tabular-nums',
        out ? 'bg-notice-error-bg text-inline-error' : 'bg-notice-warning-bg text-inline-warning',
      )}
    >
      {out ? 'Agotado' : pluralize(quantity, 'unidad', 'unidades')}
    </span>
  )
}
