import { useQueryClient } from '@tanstack/react-query'
import { ChevronLeft } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'

import { NotFoundPage } from '@/app/routes/NotFoundPage'
import { isApiError } from '@/shared/api/api-error'
import { toUserMessage } from '@/shared/api/errors'
import {
  getGetMyOrderQueryKey,
  getListMyOrdersQueryKey,
  useCancelMyOrder,
  useGetMyOrder,
} from '@/shared/api/generated/endpoints/orders/orders'
import type { OrderDetailResponse, ReturnRequestResponse } from '@/shared/api/generated/model'
import { ContactDialog } from '@/shared/domain/contact/ContactDialog'
import { ProductCover } from '@/shared/domain/product/ProductCover'
import { useCountdown } from '@/shared/hooks/useCountdown'
import { useToast } from '@/shared/hooks/useToast'
import { regionName } from '@/shared/lib/chile'
import { formatClp, formatDate, formatDateTime, formatOrderRef } from '@/shared/lib/format'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'

import { CancelOrderDialog } from './CancelOrderDialog'
import { CancelledNotice, PendingNotice } from './OrderNotices'
import { statusDate } from './order-history'
import { OrderStatusBadge } from '@/shared/domain/order/OrderStatusBadge'
import { OrderTracker } from './OrderTracker'
import { RETURN_CARD_TITLE_ID, ReturnRequestCard } from './ReturnRequestCard'
import { ReturnRequestDialog } from './ReturnRequestDialog'
import { canRequestReturn, returnDeadline, returnableLines } from './return-window'
import { ShipmentCard } from './ShipmentCard'

type Dialog = 'cancel' | 'return' | 'contact' | null

/** T23 · `/account/orders/:orderId`: one order with its tracking, products, notices and actions. */
export function OrderDetailPage() {
  const { orderId = '' } = useParams()
  const queryClient = useQueryClient()
  const toast = useToast()
  const query = useGetMyOrder(orderId)
  const order = query.data
  const cancel = useCancelMyOrder()
  const [dialog, setDialog] = useState<Dialog>(null)
  const [message, setMessage] = useState<string | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  // Where the focus goes once the page shows the new state (after cancelling or sending a request).
  const focusAfterRender = useRef<'title' | 'return' | null>(null)

  const pending = order?.status === 'PENDING_PAYMENT'
  const seconds = useCountdown(pending ? order?.paymentDeadline : null)
  // When the time runs out the shop cancels the order: ask for it again to show the real state.
  const { refetch } = query
  useEffect(() => {
    if (pending && seconds === 0) void refetch()
  }, [pending, seconds, refetch])

  useEffect(() => {
    const target = focusAfterRender.current
    focusAfterRender.current = null
    if (target === 'title') heading.current?.focus()
    if (target === 'return') document.getElementById(RETURN_CARD_TITLE_ID)?.focus()
  })

  function replaceOrder(next: OrderDetailResponse) {
    queryClient.setQueryData(getGetMyOrderQueryKey(orderId), next)
    void queryClient.invalidateQueries({ queryKey: getListMyOrdersQueryKey() })
  }

  async function confirmCancel() {
    setMessage(null)
    try {
      const updated = await cancel.mutateAsync({ orderId, data: { status: 'CANCELLED' } })
      focusAfterRender.current = 'title'
      replaceOrder(updated)
      setDialog(null)
    } catch (error) {
      setDialog(null)
      setMessage(toUserMessage(error))
      // "Ya no se puede cancelar": the order changed, so show the state it really has.
      void queryClient.invalidateQueries({ queryKey: getGetMyOrderQueryKey(orderId) })
    }
  }

  function returnSent(request: ReturnRequestResponse) {
    if (order) {
      replaceOrder({ ...order, returnRequests: [...(order.returnRequests ?? []), request] })
    }
    void queryClient.invalidateQueries({ queryKey: getGetMyOrderQueryKey(orderId) })
    focusAfterRender.current = 'return'
    setDialog(null)
    toast.message('Enviamos tu solicitud de devolución.')
  }

  if (query.error) {
    if (isApiError(query.error) && query.error.status === 404) return <NotFoundPage boxed />
    return (
      <Alert
        tone="error"
        action={
          <Button variant="ghost" size="sm" onClick={() => void query.refetch()}>
            Reintentar
          </Button>
        }
      >
        {toUserMessage(query.error, { intent: 'load' })}
      </Alert>
    )
  }

  if (!order) {
    return (
      <div aria-busy="true">
        <Skeleton className="h-9 w-72" />
        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <Skeleton className="h-96 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      </div>
    )
  }

  const ref = formatOrderRef(order.id ?? orderId)
  const lines = order.lines ?? []
  const paidAt = statusDate(order, 'PAID')
  const address = order.shippingAddress
  const requests = [...(order.returnRequests ?? [])].sort((a, b) =>
    (b.createdAt ?? '').localeCompare(a.createdAt ?? ''),
  )
  const showTracker =
    order.status === 'PAID' || order.status === 'SHIPPED' || order.status === 'DELIVERED'
  const returnable = canRequestReturn(order)

  return (
    <>
      <title>{`Mangateca · Pedido ${ref}`}</title>
      <Link
        to="/account/orders"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
      >
        <ChevronLeft aria-hidden="true" className="size-4" />
        Mis pedidos
      </Link>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h1
          ref={heading}
          tabIndex={-1}
          className="text-3xl font-extrabold tracking-tight tabular-nums outline-none"
        >
          Pedido {ref}
        </h1>
        <OrderStatusBadge status={order.status} />
      </div>
      {order.createdAt && (
        <p className="mt-1.5 text-sm text-muted-foreground">
          Realizado el {formatDate(order.createdAt)}
        </p>
      )}

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-5">
          {message && <Alert tone="error">{message}</Alert>}
          {pending && <PendingNotice order={order} seconds={seconds} />}
          {order.status === 'CANCELLED' && <CancelledNotice order={order} />}
          {requests.map((request, index) => (
            <ReturnRequestCard key={request.id} request={request} first={index === 0} />
          ))}
          {showTracker && <OrderTracker order={order} />}
          {order.shipment && <ShipmentCard shipment={order.shipment} />}
          <section aria-labelledby="lines-title" className="rounded-2xl bg-card px-6 surface">
            <h2 id="lines-title" className="border-b py-4 text-base font-bold">
              Productos
            </h2>
            <ul role="list" className="divide-y">
              {lines.map((line) => (
                <li key={line.id} className="flex items-center gap-4 py-4">
                  <Link to={`/products/${line.productId}`} tabIndex={-1} aria-hidden="true">
                    <ProductCover coverUrl={line.coverUrl} size="thumb" className="w-12" />
                  </Link>
                  <div className="min-w-0 flex-1 text-sm">
                    <Link
                      to={`/products/${line.productId}`}
                      className="font-semibold underline-offset-4 hover:underline"
                    >
                      {line.title}
                    </Link>
                    <p className="text-[0.8125rem] text-muted-foreground tabular-nums">
                      {line.quantity} × {formatClp(line.unitPrice ?? 0)}
                    </p>
                    {order.status === 'DELIVERED' && (
                      <Link
                        to={`/account/reviews?write=${line.productId}`}
                        aria-label={`Escribir reseña de ${line.title}`}
                        className="rounded-sm text-[0.8125rem] font-semibold text-brand-ink underline-offset-4 hover:underline"
                      >
                        Escribir reseña
                      </Link>
                    )}
                  </div>
                  <p className="text-sm font-bold tabular-nums">{formatClp(line.subtotal ?? 0)}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="space-y-5">
          <section aria-label="Totales" className="rounded-2xl bg-card p-6 surface">
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Productos</dt>
                <dd className="font-semibold tabular-nums">
                  {formatClp(order.productsSubtotal ?? 0)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Envío</dt>
                <dd className="font-semibold tabular-nums">
                  {order.shippingCost ? (
                    formatClp(order.shippingCost)
                  ) : (
                    <span className="text-brand-ink">Gratis</span>
                  )}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-t pt-3">
                <dt className="font-bold">Total</dt>
                <dd className="text-xl font-extrabold tabular-nums">
                  {formatClp(order.total ?? 0)}
                </dd>
              </div>
            </dl>
            {paidAt && (
              <p className="mt-4 border-t pt-4 text-[0.8125rem] text-muted-foreground">
                Pagado con tarjeta el {formatDateTime(paidAt)}
              </p>
            )}
          </section>
          {address && (
            <section className="rounded-2xl bg-card p-6 text-[0.8125rem] surface">
              <h2 className="text-sm font-bold">Envío a</h2>
              <p className="mt-2 leading-relaxed text-muted-foreground">
                <span className="block font-semibold text-foreground">{address.recipient}</span>
                <span className="block">
                  {[address.street, address.additionalInfo].filter(Boolean).join(', ')}
                </span>
                <span className="block">
                  {[address.commune, address.region ? regionName(address.region) : null]
                    .filter(Boolean)
                    .join(', ')}
                </span>
                {address.phone && <span className="block tabular-nums">{address.phone}</span>}
              </p>
            </section>
          )}
          {pending && (
            <Button
              variant="ghost"
              fullWidth
              className="text-muted-foreground"
              onClick={() => setDialog('cancel')}
            >
              Cancelar pedido
            </Button>
          )}
          {returnable && (
            <Button variant="secondary" fullWidth onClick={() => setDialog('return')}>
              Solicitar devolución
            </Button>
          )}
          <button
            type="button"
            className="block w-full text-center text-[0.8125rem] font-semibold text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            onClick={() => setDialog('contact')}
          >
            ¿Necesitas ayuda con este pedido? Escríbenos
          </button>
        </div>
      </div>

      {dialog === 'cancel' && (
        <CancelOrderDialog
          orderId={orderId}
          busy={cancel.isPending}
          onConfirm={() => void confirmCancel()}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === 'return' && (
        <ReturnRequestDialog
          orderId={orderId}
          lines={returnableLines(order)}
          deadline={returnDeadline(order)}
          onSent={returnSent}
          onBlocked={(text) => {
            setDialog(null)
            setMessage(text)
          }}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === 'contact' && (
        <ContactDialog
          context={{ kind: 'order', orderId, label: ref }}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  )
}
