import { Check, ExternalLink, Truck } from 'lucide-react'
import type { ReactNode } from 'react'
import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'

import { NotFoundPage } from '@/app/routes/NotFoundPage'
import { isApiError } from '@/shared/api/api-error'
import { toUserMessage } from '@/shared/api/errors'
import { useAdminGetOrder } from '@/shared/api/generated/endpoints/admin-orders/admin-orders'
import type { PaymentAttemptResponseResult } from '@/shared/api/generated/model'
import { BackLink } from '@/shared/components/BackLink'
import { OrderStatusBadge } from '@/shared/domain/order/OrderStatusBadge'
import { ProductCover } from '@/shared/domain/product/ProductCover'
import { regionName } from '@/shared/lib/chile'
import {
  formatClp,
  formatDate,
  formatDateTime,
  formatOrderRef,
  pluralize,
} from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'

import { CancelOrderDialog } from './CancelOrderDialog'
import { DeliverOrderDialog } from './DeliverOrderDialog'
import { OrderTimeline } from './OrderTimeline'
import { ShipmentDialog } from './ShipmentDialog'

const DAY = 24 * 3_600_000

const ATTEMPT: Record<PaymentAttemptResponseResult, string> = {
  APPROVED: 'Aprobado',
  DECLINED: 'Rechazado',
  PENDING: 'Pendiente',
}

function Card({
  title,
  action,
  children,
}: {
  title: string
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <section aria-label={title} className="rounded-2xl bg-card p-5 surface">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-bold">{title}</h2>
        {action}
      </div>
      <div className="mt-3 text-sm">{children}</div>
    </section>
  )
}

const Row = ({ label, value, total }: { label: string; value: string; total?: boolean }) => (
  <div className={cn('flex justify-between gap-4 py-1', total && 'mt-2 border-t pt-3 font-bold')}>
    <dt className={total ? undefined : 'text-muted-foreground'}>{label}</dt>
    <dd className={cn('tabular-nums', !total && 'font-semibold')}>{value}</dd>
  </div>
)

/** A6 · Detalle de pedido (`/admin/orders/:id`): what was bought, its history and who bought it. */
export function OrderDetailPage() {
  const { id = '' } = useParams()
  const query = useAdminGetOrder(id)
  const [dialog, setDialog] = useState<'ship' | 'correct' | 'deliver' | 'cancel' | null>(null)

  // An action can remove the very button that opened its dialog (shipping hides "Marcar como
  // enviado"): the focus would fall to the page, so it goes to the title instead.
  const title = useRef<HTMLHeadingElement>(null)
  const previousStatus = useRef<string>(undefined)
  const status = query.data?.status
  useEffect(() => {
    if (
      previousStatus.current &&
      status !== previousStatus.current &&
      document.activeElement === document.body
    ) {
      title.current?.focus()
    }
    previousStatus.current = status
  }, [status])

  if (isApiError(query.error) && query.error.status === 404) return <NotFoundPage />

  const order = query.data
  const ref = order ? formatOrderRef(order.id ?? id) : ''
  const paidAt = order?.statusHistory?.find((change) => change.status === 'PAID')?.changedAt
  // `dataUpdatedAt` is when the order was read: the wait is measured against that instant.
  const waitedDays = paidAt ? Math.floor((query.dataUpdatedAt - Date.parse(paidAt)) / DAY) : 0

  return (
    <>
      <title>{`Mangateca · Pedido ${ref}`.trim()}</title>
      <BackLink to="/admin/orders">Pedidos</BackLink>

      {query.isPending && <Skeleton className="mt-4 h-16 rounded-2xl" />}
      {query.isError && (
        <Alert
          tone="error"
          className="mt-4"
          action={
            <Button variant="ghost" size="sm" onClick={() => void query.refetch()}>
              Reintentar
            </Button>
          }
        >
          {toUserMessage(query.error, { intent: 'load' })}
        </Alert>
      )}

      {order && (
        <>
          <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1
                ref={title}
                tabIndex={-1}
                className="flex flex-wrap items-center gap-3 text-[1.75rem] font-extrabold tracking-tight outline-none"
              >
                Pedido {ref}
                <OrderStatusBadge status={order.status} />
              </h1>
              <p className="mt-1 text-sm text-muted-foreground tabular-nums">
                {`Hecho el ${formatDateTime(order.createdAt ?? '')} · ${pluralize(order.totalQuantity ?? 0, 'unidad', 'unidades')} · ${formatClp(order.total ?? 0)}`}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {(order.status === 'PENDING_PAYMENT' || order.status === 'PAID') && (
                <Button
                  variant="secondary"
                  className="h-10 px-4"
                  onClick={() => setDialog('cancel')}
                >
                  {order.status === 'PAID' ? 'Cancelar y reembolsar' : 'Cancelar pedido'}
                </Button>
              )}
              {order.status === 'PAID' && (
                <Button className="h-10 px-4" onClick={() => setDialog('ship')}>
                  <Truck aria-hidden="true" />
                  Marcar como enviado
                </Button>
              )}
              {order.status === 'SHIPPED' && (
                <Button className="h-10 px-4" onClick={() => setDialog('deliver')}>
                  <Check aria-hidden="true" />
                  Marcar como entregado
                </Button>
              )}
            </div>
          </div>

          {order.status === 'PAID' && waitedDays >= 1 && (
            <Alert tone="warning" className="mt-4">
              {`Pagado hace ${pluralize(waitedDays, 'día', 'días')} y aún sin enviar.`}
            </Alert>
          )}
          {order.status === 'PENDING_PAYMENT' && order.paymentDeadline && (
            <Alert tone="neutral" className="mt-4">
              {`Esperando el pago del cliente. Si no paga antes del ${formatDateTime(order.paymentDeadline)}, se cancela solo y el stock vuelve.`}
            </Alert>
          )}

          <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <div className="space-y-6">
              <Card title="Productos">
                <ul role="list" className="divide-y">
                  {(order.lines ?? []).map((line) => (
                    <li key={line.id} className="flex items-center gap-4 py-3">
                      <ProductCover
                        coverUrl={line.coverUrl}
                        size="thumb"
                        className="w-10 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/admin/products/${line.productId}`}
                          className="font-semibold underline-offset-4 hover:underline"
                        >
                          {line.title}
                        </Link>
                        <p className="text-[0.8125rem] text-muted-foreground tabular-nums">
                          {`${line.quantity} × ${formatClp(line.unitPrice ?? 0)}`}
                        </p>
                      </div>
                      <p className="font-bold tabular-nums">{formatClp(line.subtotal ?? 0)}</p>
                    </li>
                  ))}
                </ul>
                <dl className="mt-3 border-t pt-3">
                  <Row label="Productos" value={formatClp(order.productsSubtotal ?? 0)} />
                  <Row label="Envío" value={formatClp(order.shippingCost ?? 0)} />
                  <Row label="Total" value={formatClp(order.total ?? 0)} total />
                </dl>
              </Card>
              <Card title="Historial">
                <OrderTimeline order={order} />
              </Card>
            </div>

            <div className="space-y-6">
              <Card title="Cliente">
                <p className="font-semibold">
                  {order.customerId ? (
                    <Link
                      to={`/admin/users/${order.customerId}`}
                      className="underline-offset-4 hover:underline"
                    >
                      {order.customerName}
                    </Link>
                  ) : (
                    order.customerName
                  )}
                </p>
                <p className="break-all text-muted-foreground">{order.customerEmail}</p>
                <Link
                  to={`/admin/orders?customer=${encodeURIComponent(order.customerEmail ?? '')}`}
                  className="mt-2 inline-block font-semibold text-brand-ink underline-offset-4 hover:underline"
                >
                  {`Ver sus pedidos (${order.customerOrderCount ?? 0})`}
                </Link>
              </Card>

              <Card title="Dirección de envío">
                {order.shippingAddress && (
                  <address className="not-italic">
                    <p className="font-semibold">{order.shippingAddress.recipient}</p>
                    <p>{order.shippingAddress.street}</p>
                    {order.shippingAddress.additionalInfo && (
                      <p>{order.shippingAddress.additionalInfo}</p>
                    )}
                    <p>
                      {`${order.shippingAddress.commune}, ${regionName(order.shippingAddress.region)}`}
                    </p>
                    <p className="text-muted-foreground">{order.shippingAddress.phone}</p>
                  </address>
                )}
              </Card>

              {order.shipment && (
                <Card
                  title="Envío"
                  action={
                    order.status === 'SHIPPED' && (
                      <Button variant="ghost" size="sm" onClick={() => setDialog('correct')}>
                        Corregir
                      </Button>
                    )
                  }
                >
                  <dl>
                    <Row label="Transportista" value={order.shipment.carrierName ?? ''} />
                    <div className="flex justify-between gap-4 py-1">
                      <dt className="text-muted-foreground">Seguimiento</dt>
                      <dd className="font-semibold tabular-nums">
                        <a
                          href={order.shipment.trackingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 underline-offset-4 hover:underline"
                        >
                          {order.shipment.trackingNumber}
                          <span className="sr-only"> (se abre en otra pestaña)</span>
                          <ExternalLink aria-hidden="true" className="size-3.5" />
                        </a>
                      </dd>
                    </div>
                    <Row label="Enviado" value={formatDateTime(order.shipment.shippedAt ?? '')} />
                  </dl>
                </Card>
              )}

              <Card title="Pago">
                <ul role="list" className="space-y-1">
                  {(order.paymentAttempts ?? []).map((attempt, index) => (
                    <li key={index} className="flex justify-between gap-4">
                      <span>
                        <span
                          className={cn(
                            'font-semibold',
                            attempt.result === 'APPROVED' && 'text-brand-ink',
                            attempt.result === 'DECLINED' && 'text-inline-error',
                          )}
                        >
                          {ATTEMPT[attempt.result ?? 'PENDING']}
                        </span>
                        <span className="text-muted-foreground">
                          {` · ${formatDateTime(attempt.attemptedAt ?? '')}`}
                        </span>
                      </span>
                      <span className="tabular-nums">{formatClp(attempt.amount ?? 0)}</span>
                    </li>
                  ))}
                </ul>
                {order.refund && (
                  <dl className="mt-3 border-t pt-3">
                    <Row label="Reembolsado" value={formatClp(order.refund.amount ?? 0)} />
                    <Row label="Fecha" value={formatDate(order.refund.refundedAt ?? '')} />
                  </dl>
                )}
              </Card>
            </div>
          </div>
          {dialog === 'ship' && (
            <ShipmentDialog order={order} mode="ship" onClose={() => setDialog(null)} />
          )}
          {dialog === 'correct' && (
            <ShipmentDialog order={order} mode="correct" onClose={() => setDialog(null)} />
          )}
          {dialog === 'deliver' && (
            <DeliverOrderDialog order={order} onClose={() => setDialog(null)} />
          )}
          {dialog === 'cancel' && (
            <CancelOrderDialog order={order} onClose={() => setDialog(null)} />
          )}
        </>
      )}
    </>
  )
}
