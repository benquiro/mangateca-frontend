import type { ReturnRequestResponse } from '@/shared/api/generated/model'
import { formatClp, formatDate } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'

import { RETURN_REASONS, type ReturnStatus } from './return-window'

/** Where the focus goes after sending a request (the newest card's title). */
export const RETURN_CARD_TITLE_ID = 'return-card-title'

const STATE: Record<ReturnStatus, { label: string; tone: string }> = {
  PENDING: { label: 'En revisión', tone: 'bg-notice-warning-bg text-notice-warning' },
  ACCEPTED: { label: 'Aceptada', tone: 'bg-accent text-brand-ink' },
  REJECTED: { label: 'Rechazada', tone: 'bg-muted text-muted-foreground' },
  REFUNDED: { label: 'Reembolsada', tone: 'bg-accent text-brand-ink' },
  REFUND_FAILED: {
    label: 'Reembolso en proceso',
    tone: 'bg-notice-warning-bg text-notice-warning',
  },
}

/** "Devolución solicitada": the request of an order, its state and what the shop answered. */
export function ReturnRequestCard({
  request,
  first,
}: {
  request: ReturnRequestResponse
  /** The newest request owns the id the focus moves to. */
  first: boolean
}) {
  const status = request.status ?? 'PENDING'
  const state = STATE[status]
  const reason = request.reason ? RETURN_REASONS[request.reason] : null
  return (
    <section
      aria-labelledby={first ? RETURN_CARD_TITLE_ID : undefined}
      aria-label={first ? undefined : 'Devolución solicitada'}
      className="rounded-2xl bg-card px-6 py-5 surface"
    >
      <div className="flex flex-wrap items-center gap-3">
        <h2
          id={first ? RETURN_CARD_TITLE_ID : undefined}
          tabIndex={-1}
          className="text-base font-bold outline-none"
        >
          Devolución solicitada
        </h2>
        <span
          className={cn(
            'inline-flex h-6 items-center rounded-full px-2.5 text-xs font-bold whitespace-nowrap',
            state.tone,
          )}
        >
          {state.label}
        </span>
      </div>
      <p className="mt-1 text-[0.8125rem] text-muted-foreground">
        {request.createdAt ? `Enviada ${formatDate(request.createdAt)}` : 'Enviada'}
        {reason ? ` · ${reason}` : ''}
      </p>
      <ul role="list" className="mt-3 space-y-1 text-sm">
        {(request.lines ?? []).map((line) => (
          <li key={line.orderLineId} className="tabular-nums">
            {line.title} <span className="text-muted-foreground">× {line.quantity}</span>
          </li>
        ))}
      </ul>
      {status === 'PENDING' && (
        <p className="mt-3 text-[0.8125rem] text-pretty text-muted-foreground">
          La revisamos y aquí verás si la aceptamos y cuándo te devolvemos el dinero.
        </p>
      )}
      {(status === 'REJECTED' || status === 'ACCEPTED') && request.adminComment && (
        <p className="mt-3 text-[0.8125rem] text-pretty text-muted-foreground">
          {request.adminComment}
        </p>
      )}
      {status === 'REFUNDED' && (
        <p className="mt-3 text-[0.8125rem] text-pretty text-muted-foreground">
          Te devolvimos{' '}
          <span className="font-semibold text-foreground tabular-nums">
            {formatClp(request.refundAmount ?? 0)}
          </span>
          {request.refundedAt ? ` el ${formatDate(request.refundedAt)}` : ''}.
        </p>
      )}
    </section>
  )
}
