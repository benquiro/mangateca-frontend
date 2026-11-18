import { useId, type ReactNode } from 'react'

import { formatClp } from '@/shared/lib/format'

interface OrderSummaryProps {
  title: string
  productsSubtotal: number
  shippingCost: number
  total: number
  /** Between the title and the totals: lines and address, or a price notice. */
  top?: ReactNode
  /** After the totals: the main button and its note. */
  children?: ReactNode
}

/** Sticky card with products, shipping and total (checkout, payment). */
export function OrderSummary({
  title,
  productsSubtotal,
  shippingCost,
  total,
  top,
  children,
}: OrderSummaryProps) {
  const titleId = useId()
  return (
    <aside aria-labelledby={titleId} className="lg:sticky lg:top-6">
      <div className="rounded-2xl bg-card p-6 surface">
        <h2 id={titleId} className="text-base font-bold">
          {title}
        </h2>
        {top}
        <dl className="mt-5 space-y-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Productos</dt>
            <dd className="font-semibold tabular-nums">{formatClp(productsSubtotal)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Envío</dt>
            <dd className="font-semibold tabular-nums">
              {shippingCost === 0 ? (
                <span className="text-brand-ink">Gratis</span>
              ) : (
                formatClp(shippingCost)
              )}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 border-t pt-4">
            <dt className="font-bold">Total</dt>
            <dd className="text-2xl font-extrabold tabular-nums">{formatClp(total)}</dd>
          </div>
        </dl>
        {children}
      </div>
    </aside>
  )
}
