import { Link } from 'react-router'

import { AddressCard } from '@/shared/domain/address'
import { PendingOrderBanner } from '@/shared/domain/order/PendingOrderBanner'
import { OrderSummary } from '@/shared/domain/order/OrderSummary'
import { useCountdown } from '@/shared/hooks/useCountdown'
import type { OrderDetailResponse } from '@/shared/api/generated/model'
import { formatCountdown, formatOrderRef } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'

import { ReviewSection } from './ReviewSection'

/** Back from the payment: the order exists, so its address and lines are fixed and the way on is the payment. */
export function PendingCheckout({ order }: { order: OrderDetailResponse }) {
  const id = order.id ?? ''
  const seconds = useCountdown(order.paymentDeadline)

  return (
    <>
      <h1 className="pt-8 text-3xl font-extrabold tracking-tight">Envío y revisión</h1>
      <div className="mt-6">
        <PendingOrderBanner orderId={id} paymentDeadline={order.paymentDeadline ?? ''} />
      </div>
      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-12">
          <section aria-labelledby="addr-title">
            <h2 id="addr-title" className="text-lg font-bold">
              Dirección de envío
            </h2>
            <div className="mt-4">
              <AddressCard variant="readonly" address={order.shippingAddress ?? {}} />
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">
              Es la dirección del pedido {formatOrderRef(id)}.
            </p>
          </section>
          <ReviewSection
            lines={(order.lines ?? []).map((line) => ({
              id: line.id ?? line.productId ?? '',
              title: line.title ?? '',
              coverUrl: line.coverUrl,
              quantity: line.quantity ?? 1,
              total: line.subtotal ?? 0,
            }))}
          />
        </div>
        <OrderSummary
          title="Resumen"
          productsSubtotal={order.productsSubtotal ?? 0}
          shippingCost={order.shippingCost ?? 0}
          total={order.total ?? 0}
        >
          <Button asChild size="lg" fullWidth className="mt-6 h-11">
            <Link to={`/checkout/${id}/payment`}>Continuar al pago</Link>
          </Button>
          <p className="mt-4 text-center text-xs leading-relaxed text-pretty text-muted-foreground">
            Quedan{' '}
            <span aria-live="off" className="font-semibold tabular-nums">
              {formatCountdown(seconds ?? 0)}
            </span>{' '}
            para pagar este pedido.
          </p>
        </OrderSummary>
      </div>
    </>
  )
}
