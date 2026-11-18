import type { OrderSummaryResponse } from '@/shared/api/generated/model'
import { cn } from '@/shared/lib/utils'

export type OrderStatus = NonNullable<OrderSummaryResponse['status']>

// Guide, "Estados del pedido": always text, never only colour.
const STATUS: Record<OrderStatus, { label: string; tone: string }> = {
  PENDING_PAYMENT: { label: 'Pendiente de pago', tone: 'bg-notice-warning-bg text-notice-warning' },
  PAID: { label: 'Pagado', tone: 'bg-accent text-brand-ink' },
  SHIPPED: { label: 'Enviado', tone: 'bg-status-shipped-bg text-status-shipped' },
  DELIVERED: { label: 'Entregado', tone: 'bg-primary text-primary-foreground' },
  CANCELLED: { label: 'Cancelado', tone: 'bg-muted text-muted-foreground' },
}

/** Rounded label with the state of an order: one map for the store and, later, the administration. */
export function OrderStatusBadge({
  status,
  className,
}: {
  status?: OrderStatus
  className?: string
}) {
  if (!status) return null
  const { label, tone } = STATUS[status]
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center rounded-full px-2.5 text-xs font-bold whitespace-nowrap',
        tone,
        className,
      )}
    >
      {label}
    </span>
  )
}
