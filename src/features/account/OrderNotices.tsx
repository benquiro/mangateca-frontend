import { Clock } from 'lucide-react'
import { Link } from 'react-router'

import type { OrderDetailResponse } from '@/shared/api/generated/model'
import { formatClp, formatCountdown, formatDateTime } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'

import { statusDate } from './order-history'

/** Amber notice of an order waiting for payment: time left and the way to pay it. */
export function PendingNotice({
  order,
  seconds,
}: {
  order: OrderDetailResponse
  seconds: number | null
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl bg-notice-warning-bg px-6 py-4">
      <Clock aria-hidden="true" className="size-5 shrink-0 text-inline-warning" />
      <p className="min-w-0 flex-1 text-sm">
        {seconds !== null && (
          <span className="font-semibold">
            Tienes <span className="tabular-nums">{formatCountdown(seconds)}</span> para pagar.
          </span>
        )}{' '}
        <span className="text-muted-foreground">Si el plazo termina, cancelamos el pedido.</span>
      </p>
      <Button asChild>
        <Link to={`/checkout/${order.id}/payment`}>Pagar {formatClp(order.total ?? 0)}</Link>
      </Button>
    </div>
  )
}

/** Grey notice of a cancelled order: who cancelled it, and whether money came back. */
export function CancelledNotice({ order }: { order: OrderDetailResponse }) {
  const when = statusDate(order, 'CANCELLED')
  const date = when ? formatDateTime(when) : null
  const reason =
    order.cancellationReason === 'EXPIRED'
      ? `Se canceló${date ? ` el ${date}` : ''} porque terminó el plazo para pagar.`
      : order.cancellationReason === 'ADMIN'
        ? `Cancelamos este pedido${date ? ` el ${date}` : ''}.`
        : `Cancelaste este pedido${date ? ` el ${date}` : ''}.`
  const refund = order.refund
  return (
    <div className="rounded-2xl bg-muted px-6 py-4 text-sm">
      <p className="font-semibold">{reason}</p>
      <p className="mt-0.5 text-pretty text-muted-foreground">
        {refund ? (
          <>
            Te devolvimos{' '}
            <span className="font-semibold text-foreground tabular-nums">
              {formatClp(refund.amount ?? order.total ?? 0)}
            </span>{' '}
            a tu tarjeta{refund.refundedAt ? ` el ${formatDateTime(refund.refundedAt)}` : ''}. Puede
            tardar unos días en verse en tu estado de cuenta.
          </>
        ) : (
          'No se hizo ningún cargo y los productos volvieron a la tienda.'
        )}
      </p>
    </div>
  )
}
