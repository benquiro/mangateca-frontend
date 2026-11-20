import type {
  ReturnRequestResponseReason,
  ReturnRequestResponseStatus,
} from '@/shared/api/generated/model'

/** Status of a return request as a pill (guide, "Devoluciones"): always text, never only colour. */
export const RETURN_STATUS: Record<ReturnRequestResponseStatus, { label: string; tone: string }> = {
  PENDING: { label: 'Pendiente', tone: 'bg-notice-warning-bg text-notice-warning' },
  ACCEPTED: { label: 'Aceptada', tone: 'bg-status-shipped-bg text-status-shipped' },
  REFUND_FAILED: { label: 'Reembolso fallido', tone: 'bg-notice-error-bg text-notice-error' },
  REFUNDED: { label: 'Reembolsada', tone: 'bg-accent text-brand-ink' },
  REJECTED: { label: 'Rechazada', tone: 'bg-muted text-muted-foreground' },
}

/** The reason as the administration reads it; the store keeps its own wording. */
export const RETURN_REASON: Record<ReturnRequestResponseReason, string> = {
  DAMAGED: 'Llegó dañado',
  WRONG_ITEM: 'No es el que pedí',
  NOT_AS_DESCRIBED: 'No es como se describía',
  CHANGED_MIND: 'Cambié de opinión',
}
