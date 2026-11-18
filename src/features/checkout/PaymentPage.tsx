import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import { useParams } from 'react-router'

import { useCheckoutFinish } from '@/app/layouts/checkout-progress'
import { NotFoundPage } from '@/app/routes/NotFoundPage'
import { isApiError } from '@/shared/api/api-error'
import { toUserMessage } from '@/shared/api/errors'
import {
  getGetMyOrderQueryKey,
  payOrder,
  useGetMyOrder,
} from '@/shared/api/generated/endpoints/orders/orders'
import { AddressCard } from '@/shared/domain/address'
import { OrderLineList } from '@/shared/domain/order/OrderLineList'
import { OrderSummary } from '@/shared/domain/order/OrderSummary'
import { PaymentCountdown } from '@/shared/domain/order/PaymentCountdown'
import { useCountdown } from '@/shared/hooks/useCountdown'
import { formatOrderRef } from '@/shared/lib/format'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'
import { Spinner } from '@/shared/ui/spinner'

import { CardForm } from './CardForm'
import { simulatedTokenizer, type CardData, type CardTokenizer } from './card-tokenizer'
import { declinedCount, isProcessing, wasDeclined, type SubmittedPayment } from './payment-state'
import { PaymentResult } from './PaymentResult'

/** How often the order is asked again while the gateway has not answered. */
const POLL_MS = 2000

const PAID_STATUSES = ['PAID', 'SHIPPED', 'DELIVERED']

/** Not a secret: only to tell two submissions of the same card apart without keeping the number around. */
function fingerprint(card: CardData) {
  let hash = 5381
  for (const char of JSON.stringify(card)) hash = (hash * 33) ^ char.charCodeAt(0)
  return String(hash >>> 0)
}

interface Attempt {
  fingerprint: string
  key: string
  token: string
  declinedBefore: number
}

/** T20 · `/checkout/:orderId/payment`: card form, countdown, processing and the final screens. */
export function PaymentPage({ tokenizer = simulatedTokenizer }: { tokenizer?: CardTokenizer }) {
  const { orderId = '' } = useParams()
  const queryClient = useQueryClient()
  const [submitted, setSubmitted] = useState<SubmittedPayment | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  // The last attempt, so sending the same card again reuses its key and token instead of charging twice.
  const lastAttempt = useRef<Attempt | null>(null)

  const query = useGetMyOrder(orderId, {
    query: {
      refetchInterval: (current) => (isProcessing(current.state.data, submitted) ? POLL_MS : false),
    },
  })
  const order = query.data
  const seconds = useCountdown(order?.paymentDeadline)

  const pay = useMutation({
    mutationFn: ({ token, key }: { token: string; key: string }) =>
      payOrder(orderId, { paymentToken: token }, { headers: { 'Idempotency-Key': key } }),
  })

  const paid = order !== undefined && PAID_STATUSES.includes(order.status ?? '')
  const cancelled = order?.status === 'CANCELLED'
  const expired =
    (cancelled && order?.cancellationReason === 'EXPIRED') ||
    (order?.status === 'PENDING_PAYMENT' && seconds === 0)
  const result = paid ? 'paid' : expired ? 'expired' : cancelled ? 'cancelled' : null
  useCheckoutFinish(result === null ? null : result === 'paid' ? 'paid' : 'expired')

  async function send(card: CardData) {
    setMessage(null)
    const declinedBefore = declinedCount(order)
    const print = fingerprint(card)
    const previous = lastAttempt.current
    const again =
      previous !== null &&
      previous.fingerprint === print &&
      previous.declinedBefore === declinedBefore
    try {
      const token = again ? previous.token : await tokenizer.tokenize(card)
      const key = again ? previous.key : crypto.randomUUID()
      lastAttempt.current = { fingerprint: print, key, token, declinedBefore }
      const updated = await pay.mutateAsync({ token, key })
      queryClient.setQueryData(getGetMyOrderQueryKey(orderId), updated)
      setSubmitted({ declinedBefore })
    } catch (error) {
      if (
        isApiError(error) &&
        (error.type === 'payment-in-progress' || error.type === 'idempotency-key-in-progress')
      ) {
        setSubmitted({ declinedBefore })
        return
      }
      if (isApiError(error) && error.type === 'order-status-conflict') {
        await query.refetch()
        return
      }
      setMessage(toUserMessage(error, { intent: 'save' }))
    }
  }

  if (query.error) {
    if (isApiError(query.error) && query.error.status === 404) return <NotFoundPage />
    return (
      <Alert
        tone="error"
        className="mt-8"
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
      <div
        aria-busy="true"
        className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]"
      >
        <Skeleton className="h-80 rounded-2xl" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    )
  }

  if (result) {
    return (
      <>
        <title>
          Mangateca · {result === 'paid' ? 'Gracias por tu compra' : 'El plazo para pagar terminó'}
        </title>
        <PaymentResult kind={result} order={order} />
      </>
    )
  }

  const processing = isProcessing(order, submitted)
  const declined = wasDeclined(order, submitted)

  return (
    <>
      <title>Mangateca · Pago</title>
      <div className="pt-8">
        <h1 className="text-3xl font-extrabold tracking-tight">Pago</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Pedido{' '}
          <span className="font-semibold text-foreground tabular-nums">
            {formatOrderRef(orderId)}
          </span>
        </p>
      </div>
      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-5">
          {seconds !== null && <PaymentCountdown seconds={seconds} />}
          {declined && (
            <Alert tone="error" className="rounded-2xl px-6 py-4 text-sm">
              <p className="font-bold">No se pudo procesar el pago</p>
              <p className="mt-0.5">
                Tu banco rechazó el cobro. Revisa los datos o prueba con otra tarjeta; no se hizo
                ningún cargo.
              </p>
            </Alert>
          )}
          {message && (
            <Alert tone="error" className="rounded-2xl px-6 py-4 text-sm">
              {message}
            </Alert>
          )}
          <section aria-labelledby="card-title" className="rounded-2xl bg-card p-6 surface">
            <div hidden={processing}>
              <CardForm
                total={order.total ?? 0}
                busy={pay.isPending}
                focusSignal={declined ? 1 : 0}
                onSubmit={(card) => void send(card)}
              />
            </div>
            {processing && (
              <div role="status" className="py-12 text-center">
                <Spinner size="lg" className="text-brand-ink" />
                <h2 className="mt-5 text-lg font-bold">Estamos confirmando tu pago</h2>
                <p className="mx-auto mt-1.5 max-w-sm text-sm text-pretty text-muted-foreground">
                  Suele tardar unos segundos. No cierres ni recargues esta ventana.
                </p>
              </div>
            )}
          </section>
        </div>
        <OrderSummary
          title="Tu pedido"
          productsSubtotal={order.productsSubtotal ?? 0}
          shippingCost={order.shippingCost ?? 0}
          total={order.total ?? 0}
          top={
            <>
              <div className="mt-4">
                <OrderLineList
                  variant="compact"
                  lines={(order.lines ?? []).map((line) => ({
                    id: line.id ?? line.productId ?? '',
                    title: line.title ?? '',
                    coverUrl: line.coverUrl,
                    quantity: line.quantity ?? 1,
                    total: line.subtotal ?? 0,
                  }))}
                />
              </div>
              <div className="mt-5 border-t pt-5 text-[0.8125rem]">
                <p className="font-semibold">Envío a</p>
                <div className="mt-1">
                  <AddressCard variant="inline" address={order.shippingAddress ?? {}} />
                </div>
              </div>
            </>
          }
        />
      </div>
    </>
  )
}
