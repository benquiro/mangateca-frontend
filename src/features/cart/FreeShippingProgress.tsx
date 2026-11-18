import { Check } from 'lucide-react'

import { freeShippingProgress } from '@/shared/lib/cart'
import { formatClp } from '@/shared/lib/format'

interface FreeShippingProgressProps {
  productsSubtotal: number
  /** `missingForFreeShipping` from the API; `0` once the order qualifies. */
  missing: number
}

/** Card with the way to free shipping. The container hides it when no product is available. */
export function FreeShippingProgress({ productsSubtotal, missing }: FreeShippingProgressProps) {
  const reached = missing <= 0
  const share = freeShippingProgress(productsSubtotal, missing)

  return (
    <div className="mb-5 rounded-2xl bg-card px-6 py-5 surface">
      {reached ? (
        <p className="flex items-center gap-2 text-sm font-semibold text-brand-ink">
          <Check aria-hidden="true" className="size-4" />
          Tu pedido tiene envío gratis
        </p>
      ) : (
        <p className="text-sm">
          Te faltan <span className="font-bold tabular-nums">{formatClp(missing)}</span> para el{' '}
          <span className="font-semibold">envío gratis</span>.
        </p>
      )}
      <div
        role="progressbar"
        aria-label="Progreso hacia el envío gratis"
        aria-valuemin={0}
        aria-valuemax={productsSubtotal + Math.max(missing, 0)}
        aria-valuenow={productsSubtotal}
        className="mt-3 h-2 overflow-hidden rounded-full bg-muted"
      >
        <span
          className="block h-full rounded-full bg-primary motion-safe:transition-[width] motion-safe:duration-600 motion-safe:ease-(--ease-out-soft)"
          style={{ width: `${share * 100}%` }}
        />
      </div>
    </div>
  )
}
