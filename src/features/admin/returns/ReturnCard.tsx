import { Check } from 'lucide-react'
import { useId } from 'react'
import { Link } from 'react-router'

import type { ReturnRequestResponse } from '@/shared/api/generated/model'
import { ProductCover } from '@/shared/domain/product/ProductCover'
import { formatClp, formatDate, formatOrderRef } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'

import { WaitingFlag } from '../shared/WaitingFlag'
import { RETURN_REASON, RETURN_STATUS } from './labels'

export type ReturnAction = 'accept' | 'reject' | 'receipt'

const DAY = 24 * 3_600_000
const linkClass = 'font-semibold text-brand-ink hover:underline'

/** What was decided or paid, in one line under the reason. */
function resolution(request: ReturnRequestResponse) {
  const { status, decidedAt, decidedBy, receivedAt, refundedAt, adminComment } = request
  const day = (value?: string | null) => (value ? formatDate(value) : '')
  switch (status) {
    case 'ACCEPTED':
      return `Aceptada el ${day(decidedAt)} por ${decidedBy}`
    case 'REFUND_FAILED':
      return `Aceptada el ${day(decidedAt)} · Recibida el ${day(receivedAt)}: la pasarela no respondió`
    case 'REFUNDED':
      return `Reembolsada el ${day(refundedAt)}`
    case 'REJECTED':
      return `Rechazada el ${day(decidedAt)} por ${decidedBy}: «${adminComment}»`
    default:
      return ''
  }
}

/** A return request of the administration (A7): who asked, why, what comes back and what can be done. */
export function ReturnCard({
  request,
  now,
  onAction,
}: {
  request: ReturnRequestResponse
  now: number
  onAction: (action: ReturnAction) => void
}) {
  const titleId = useId()
  const status = request.status ?? 'PENDING'
  const { label, tone } = RETURN_STATUS[status]
  const orderId = request.orderId ?? ''
  const ref = formatOrderRef(request.id ?? '')
  const note = resolution(request)

  return (
    <article aria-labelledby={titleId} className="rounded-2xl bg-card p-5 surface">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 id={titleId} className="text-[0.9375rem] font-bold">
              Solicitud {ref}
            </h2>
            <span
              className={cn(
                'inline-flex h-6 items-center rounded-full px-2.5 text-xs font-bold whitespace-nowrap',
                tone,
              )}
            >
              {label}
            </span>
          </div>
          <p className="mt-1 text-[0.8125rem] text-muted-foreground">
            Pedida el {formatDate(request.createdAt ?? '')}
            {status === 'PENDING' && (
              <>
                {' · '}
                <WaitingFlag
                  since={request.createdAt ?? ''}
                  lateOnly
                  lowercase
                  lateAfter={2 * DAY}
                  now={now}
                />
              </>
            )}
            {' · '}
            <span className="font-semibold text-foreground">{request.customer?.name}</span>
            {' · '}
            {request.customer?.email}
          </p>
        </div>
        <div className="flex gap-2">
          {status === 'PENDING' && (
            <>
              <Button
                variant="secondary"
                size="sm"
                aria-label={`Rechazar solicitud ${ref}`}
                onClick={() => onAction('reject')}
              >
                Rechazar
              </Button>
              <Button
                size="sm"
                aria-label={`Aceptar solicitud ${ref}`}
                onClick={() => onAction('accept')}
              >
                <Check aria-hidden="true" />
                Aceptar
              </Button>
            </>
          )}
          {(status === 'ACCEPTED' || status === 'REFUND_FAILED') && (
            <Button
              size="sm"
              aria-label={`${status === 'ACCEPTED' ? 'Registrar recepción y reembolsar' : 'Reintentar reembolso'} de ${ref}`}
              onClick={() => onAction('receipt')}
            >
              {status === 'ACCEPTED' ? 'Registrar recepción y reembolsar' : 'Reintentar reembolso'}
            </Button>
          )}
        </div>
      </div>

      <div className="mt-4 grid gap-6 border-t pt-4 text-[0.8125rem] sm:grid-cols-[minmax(0,1fr)_18rem]">
        <div>
          <p className="text-xs font-semibold text-muted-foreground">Motivo</p>
          <p className="mt-1 font-semibold">{request.reason && RETURN_REASON[request.reason]}</p>
          {request.comment && (
            <blockquote className="mt-1.5 border-s-2 ps-3 text-muted-foreground">
              «{request.comment}»
            </blockquote>
          )}
          {note && <p className="mt-3 text-xs text-muted-foreground">{note}</p>}
        </div>
        <div>
          <p className="text-xs font-semibold text-muted-foreground">Productos a devolver</p>
          <ul role="list" className="mt-2 space-y-2">
            {(request.lines ?? []).map((line) => (
              <li key={line.orderLineId} className="flex items-center gap-2.5">
                <ProductCover coverUrl={line.coverUrl} size="thumb" />
                <Link
                  to={`/admin/products/${line.productId}`}
                  className={cn('min-w-0 flex-1 break-words', linkClass)}
                >
                  {line.title}
                </Link>
                <span className="text-muted-foreground tabular-nums">
                  {line.quantity} × {formatClp(line.unitPrice ?? 0)}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 border-t pt-2 text-muted-foreground">
            Pedido{' '}
            <Link to={`/admin/orders/${orderId}`} className={linkClass}>
              {formatOrderRef(orderId)}
            </Link>
            {request.deliveredAt && <> · entregado el {formatDate(request.deliveredAt)}</>}
          </p>
          <p className="mt-1 flex justify-between font-semibold">
            <span>Monto</span>
            <span className="tabular-nums">{formatClp(request.refundAmount ?? 0)}</span>
          </p>
        </div>
      </div>
    </article>
  )
}
