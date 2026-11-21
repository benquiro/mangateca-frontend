import { ChevronLeft, Lock } from 'lucide-react'
import { useId } from 'react'
import { Link } from 'react-router'

import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { formatClp } from '@/shared/lib/format'

interface CartSummaryProps {
  productsSubtotal: number
  shippingCost: number
  total: number
  /** Some line cannot be bought as it is, so the purchase cannot continue. */
  blocked: boolean
  /** Where "Finalizar compra" goes: the checkout, or the sign-in that leads to it. */
  checkoutTo: string
}

/** Totals of the available lines (the API already leaves out the rest) and the way forward. */
export function CartSummary({
  productsSubtotal,
  shippingCost,
  total,
  blocked,
  checkoutTo,
}: CartSummaryProps) {
  const noteId = useId()
  const empty = productsSubtotal === 0
  const cannotContinue = blocked || empty

  return (
    <aside aria-labelledby={`${noteId}-title`} className="lg:sticky lg:top-6">
      <div className="rounded-2xl bg-card p-6 surface">
        <h2 id={`${noteId}-title`} className="text-base font-bold">
          Resumen
        </h2>
        <dl className="mt-5 space-y-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Productos</dt>
            <dd className="font-semibold tabular-nums">{formatClp(productsSubtotal)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Envío</dt>
            <dd className="font-semibold tabular-nums">
              {empty ? (
                '—'
              ) : shippingCost === 0 ? (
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
        {blocked && (
          <Alert tone="warning" className="mt-5">
            <span id={noteId}>Revisa los productos marcados para poder continuar.</span>
          </Alert>
        )}
        {cannotContinue ? (
          <Button
            size="lg"
            fullWidth
            className="mt-5"
            aria-disabled="true"
            aria-describedby={blocked ? noteId : undefined}
            onClick={(event) => event.preventDefault()}
          >
            Finalizar compra
          </Button>
        ) : (
          <Button asChild size="lg" fullWidth className="mt-5">
            <Link to={checkoutTo}>Finalizar compra</Link>
          </Button>
        )}
        <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <Lock aria-hidden="true" className="size-3.5" />
          Pago seguro con tarjeta en el siguiente paso
        </p>
      </div>
      <Link
        to="/catalog"
        className="mt-4 flex items-center justify-center gap-1 text-sm font-semibold text-brand-ink underline-offset-4 hover:underline"
      >
        <ChevronLeft aria-hidden="true" className="size-4" />
        Seguir comprando
      </Link>
    </aside>
  )
}
