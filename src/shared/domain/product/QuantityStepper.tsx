import { Minus, Plus, Trash2 } from 'lucide-react'

import { MAX_LINE_QUANTITY } from '@/shared/lib/cart'
import { cn } from '@/shared/lib/utils'

const buttonClass =
  'grid h-full w-9 place-items-center rounded-md text-muted-foreground transition-colors duration-150 hover:text-foreground aria-disabled:pointer-events-none aria-disabled:opacity-35'

interface QuantityStepperProps {
  value: number
  /** Product name, for the accessible names ("Cantidad de Frieren, Vol. 11"). */
  name: string
  onChange: (quantity: number) => void
  /**
   * `detail`: the product page, `−` stops at 1. `cart`: with one unit `−` is a trash can that
   * calls `onRemove`.
   */
  mode?: 'detail' | 'cart'
  onRemove?: () => void
  /** Cart line that cannot be bought: only the trash can, so the line can be removed. */
  removeOnly?: boolean
  max?: number
  className?: string
}

/**
 * Quantity selector. Controls use `aria-disabled` instead of `disabled` so the keyboard focus
 * stays on them when the limit is reached or a request is running.
 */
export function QuantityStepper({
  value,
  name,
  onChange,
  mode = 'detail',
  onRemove,
  removeOnly = false,
  max = MAX_LINE_QUANTITY,
  className,
}: QuantityStepperProps) {
  const frame = cn('inline-flex h-10 items-center rounded-md bg-card shadow-border', className)
  const removeLabel = `Quitar ${name} del carrito`

  if (removeOnly) {
    return (
      <div className={frame}>
        <button type="button" aria-label={removeLabel} onClick={onRemove} className={buttonClass}>
          <Trash2 aria-hidden="true" className="size-4" />
        </button>
      </div>
    )
  }

  const removes = mode === 'cart' && value <= 1
  const atMinimum = mode === 'detail' && value <= 1
  const atMaximum = value >= max

  return (
    <div role="group" aria-label={`Cantidad de ${name}`} className={frame}>
      <button
        type="button"
        aria-label={removes ? removeLabel : 'Quitar una unidad'}
        aria-disabled={atMinimum || undefined}
        onClick={() => {
          if (atMinimum) return
          if (removes) onRemove?.()
          else onChange(value - 1)
        }}
        className={buttonClass}
      >
        {removes ? (
          <Trash2 aria-hidden="true" className="size-4" />
        ) : (
          <Minus aria-hidden="true" className="size-4" />
        )}
      </button>
      <output aria-live="polite" className="min-w-7 text-center text-sm font-bold tabular-nums">
        {value}
      </output>
      <button
        type="button"
        aria-label="Añadir una unidad"
        aria-disabled={atMaximum || undefined}
        onClick={() => {
          if (!atMaximum) onChange(value + 1)
        }}
        className={buttonClass}
      >
        <Plus aria-hidden="true" className="size-4" />
      </button>
    </div>
  )
}
