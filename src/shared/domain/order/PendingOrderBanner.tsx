import { Timer } from 'lucide-react'
import type { ReactNode } from 'react'

import { useCountdown } from '@/shared/hooks/useCountdown'
import { formatCountdown, formatOrderRef } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'

import { ENDING_SOON_SECONDS } from './PaymentCountdown'

interface PendingOrderBannerProps {
  orderId: string
  paymentDeadline: string
  /** "Continuar al pago", on the cart. */
  action?: ReactNode
}

/** "Tienes un pedido pendiente de pago", with its number and a live countdown. Gone when time runs out. */
export function PendingOrderBanner({ orderId, paymentDeadline, action }: PendingOrderBannerProps) {
  const seconds = useCountdown(paymentDeadline)
  if (seconds === null || seconds === 0) return null
  const ending = seconds < ENDING_SOON_SECONDS

  return (
    <div
      role="status"
      className={cn(
        'flex flex-wrap items-center gap-4 rounded-2xl px-6 py-4 surface',
        ending ? 'bg-notice-warning-bg' : 'bg-card',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'grid size-10 shrink-0 place-items-center rounded-full',
          ending ? 'bg-warning/15 text-notice-warning' : 'bg-accent text-brand-ink',
        )}
      >
        <Timer className="size-[1.125rem]" />
      </span>
      <div className="min-w-0 flex-1 text-sm">
        <p className="font-semibold">Tienes un pedido pendiente de pago</p>
        <p className="mt-0.5 text-[0.8125rem] text-muted-foreground">
          Pedido {formatOrderRef(orderId)} · quedan{' '}
          <span aria-live="off" className="font-semibold text-foreground tabular-nums">
            {formatCountdown(seconds)}
          </span>{' '}
          para pagarlo. Tus productos siguen apartados.
        </p>
      </div>
      {action}
    </div>
  )
}
