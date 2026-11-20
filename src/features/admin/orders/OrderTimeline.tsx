import type { AdminOrderDetailResponse } from '@/shared/api/generated/model'
import { formatClp, formatDateTime } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'

import { CANCELLATION_REASON, CARRIERS } from './labels'

interface TimelineEvent {
  at: string
  title: string
  detail: string
}

const carrierName = (carrier?: string | null) =>
  carrier ? (CARRIERS[carrier as keyof typeof CARRIERS] ?? carrier) : undefined

const join = (...parts: (string | null | undefined | false)[]) => parts.filter(Boolean).join(' · ')

/**
 * The history of an order from the three places the API keeps it: status changes, shipment
 * corrections and the refund, oldest first. The API has no gateway name and does not tell the
 * customer from the system when `adminEmail` is empty, so those lines say what they can prove.
 */
function buildTimeline(order: AdminOrderDetailResponse): TimelineEvent[] {
  const corrections = [...(order.shipmentCorrections ?? [])].sort((a, b) =>
    (a.correctedAt ?? '').localeCompare(b.correctedAt ?? ''),
  )
  const paymentRef = order.paymentAttempts?.find(
    (attempt) => attempt.result === 'APPROVED',
  )?.gatewayReference
  // What left the warehouse: the data before the first correction, or the current shipment.
  const first = corrections[0]
  const shippedWith = first
    ? join(carrierName(first.previousCarrier), first.previousTrackingNumber)
    : join(order.shipment?.carrierName, order.shipment?.trackingNumber)

  const events: TimelineEvent[] = []
  for (const change of order.statusHistory ?? []) {
    const by = change.adminEmail && `por ${change.adminEmail}`
    const note = change.note && `"${change.note}"`
    const at = change.changedAt ?? ''
    switch (change.status) {
      case 'PENDING_PAYMENT':
        events.push({ at, title: 'Pedido creado', detail: 'Por el cliente' })
        break
      case 'PAID':
        events.push({ at, title: 'Pago aprobado', detail: paymentRef ? `ref. ${paymentRef}` : '' })
        break
      case 'SHIPPED':
        events.push({ at, title: 'Enviado', detail: join(shippedWith, by, note) })
        break
      case 'DELIVERED':
        events.push({
          at,
          title: 'Entregado',
          detail: join(change.adminEmail && `Por ${change.adminEmail}`, note),
        })
        break
      case 'CANCELLED': {
        const reason = change.cancellationReason ?? order.cancellationReason
        const who =
          reason === 'ADMIN'
            ? change.adminEmail && `Por ${change.adminEmail}`
            : reason === 'CUSTOMER'
              ? 'Por el cliente'
              : reason && CANCELLATION_REASON[reason]
        events.push({
          at,
          title: 'Cancelado',
          detail: join(who, note),
        })
        break
      }
    }
  }
  for (const correction of corrections) {
    events.push({
      at: correction.correctedAt ?? '',
      title: 'Envío corregido',
      detail: `Antes: ${join(
        carrierName(correction.previousCarrier),
        correction.previousTrackingNumber,
        correction.adminEmail && `por ${correction.adminEmail}`,
      )}`,
    })
  }
  if (order.refund) {
    events.push({
      at: order.refund.refundedAt ?? '',
      title: 'Reembolso emitido',
      detail: join(
        formatClp(order.refund.amount ?? 0),
        order.refund.gatewayReference && `ref. ${order.refund.gatewayReference}`,
      ),
    })
  }
  // Array.sort is stable: events with the same instant keep the order they were added in.
  return events.sort((a, b) => a.at.localeCompare(b.at))
}

/** "Historial": a line of dots, one per event, oldest first. */
export function OrderTimeline({ order }: { order: AdminOrderDetailResponse }) {
  const events = buildTimeline(order)
  return (
    <ol aria-label="Historial" className="relative space-y-4 border-s ps-5">
      {events.map((event, index) => (
        <li key={index} className="relative text-sm">
          <span
            aria-hidden="true"
            className={cn(
              'absolute -start-[1.5625rem] top-1.5 size-2 rounded-full',
              index === events.length - 1 ? 'bg-foreground' : 'bg-muted-foreground/40',
            )}
          />
          <p className="font-semibold">
            {event.title}
            <span className="font-normal text-muted-foreground">
              {' · '}
              <time dateTime={event.at}>{formatDateTime(event.at)}</time>
            </span>
          </p>
          {event.detail && <p className="text-xs text-muted-foreground">{event.detail}</p>}
        </li>
      ))}
    </ol>
  )
}
