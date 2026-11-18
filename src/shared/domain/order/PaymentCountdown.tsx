import { Timer } from 'lucide-react'

import { formatCountdown } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'

/** Under five minutes the countdown turns amber. */
export const ENDING_SOON_SECONDS = 5 * 60

/** "Tienes 29:41 para pagar", with what happens when it ends. Amber with under five minutes. */
export function PaymentCountdown({ seconds }: { seconds: number }) {
  const ending = seconds < ENDING_SOON_SECONDS
  return (
    <div
      data-ending={ending || undefined}
      className={cn(
        'flex items-center gap-4 rounded-2xl px-6 py-4 surface',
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
      <div className="text-sm">
        <p className="font-semibold">
          Tienes <span className="font-extrabold tabular-nums">{formatCountdown(seconds)}</span>{' '}
          para pagar
        </p>
        <p className="mt-0.5 text-[0.8125rem] text-muted-foreground">
          Si el plazo termina, cancelamos el pedido y los productos vuelven a la tienda.
        </p>
      </div>
    </div>
  )
}
