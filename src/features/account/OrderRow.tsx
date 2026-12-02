import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'

import type { OrderSummaryResponse } from '@/shared/api/generated/model'
import { formatClp, formatDate, formatOrderRef, formatTime, pluralize } from '@/shared/lib/format'

import { OrderStatusBadge } from '@/shared/domain/order/OrderStatusBadge'

/** One order of the list: the whole row is the link to its detail. */
export function OrderRow({ order }: { order: OrderSummaryResponse }) {
  const id = order.id ?? ''
  // The server cancels an order that is not paid in time, so a pending one always has a deadline ahead.
  const payBefore = order.status === 'PENDING_PAYMENT' ? order.paymentDeadline : undefined
  return (
    <li>
      <Link
        to={`/account/orders/${id}`}
        className="group flex flex-wrap items-center gap-x-4 gap-y-2 px-6 py-5 transition-colors duration-150 ease-out hover:bg-accent/45 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:flex-nowrap sm:gap-6"
      >
        <div className="min-w-0 basis-full sm:flex-1 sm:basis-0">
          <p className="text-sm font-bold tabular-nums">Pedido {formatOrderRef(id)}</p>
          <p className="mt-0.5 text-[0.8125rem] text-muted-foreground">
            {order.createdAt ? `${formatDate(order.createdAt)} · ` : ''}
            {pluralize(order.totalQuantity ?? 0, 'producto', 'productos')}
          </p>
          {payBefore && (
            <p className="mt-0.5 text-[0.8125rem] font-semibold text-warning">
              Págalo antes de las {formatTime(payBefore)}
            </p>
          )}
        </div>
        <OrderStatusBadge status={order.status} />
        <p className="ms-auto text-end text-sm font-bold tabular-nums sm:ms-0 sm:w-24">
          {formatClp(order.total ?? 0)}
        </p>
        <ChevronRight
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground transition-[translate] duration-200 ease-(--ease-out-soft) motion-safe:group-hover:translate-x-[3px]"
        />
      </Link>
    </li>
  )
}
