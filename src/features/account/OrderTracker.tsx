import { Check } from 'lucide-react'

import type { OrderDetailResponse } from '@/shared/api/generated/model'
import { formatDayMonth } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'

import { statusDate } from './order-history'

interface Step {
  label: string
  date: string | null
  done: boolean
}

function stepsOf(order: OrderDetailResponse): Step[] {
  const status = order.status
  const shipped = status === 'SHIPPED' || status === 'DELIVERED'
  return [
    { label: 'Pagado', date: statusDate(order, 'PAID'), done: true },
    {
      label: 'Enviado',
      date: statusDate(order, 'SHIPPED') ?? order.shipment?.shippedAt ?? null,
      done: shipped,
    },
    { label: 'Entregado', date: statusDate(order, 'DELIVERED'), done: status === 'DELIVERED' },
  ]
}

/** Paid, shipped, delivered: three steps joined by a line that turns green as the order moves on. */
export function OrderTracker({ order }: { order: OrderDetailResponse }) {
  const steps = stepsOf(order)
  return (
    <ol
      aria-label="Seguimiento del pedido"
      className="grid grid-cols-3 rounded-2xl bg-card px-6 py-6 surface"
    >
      {steps.map((step, index) => (
        <li
          key={step.label}
          aria-current={step.done && !steps[index + 1]?.done ? 'step' : undefined}
          className={cn(
            'relative text-center',
            index > 0 &&
              "before:absolute before:start-[calc(-50%+1rem)] before:end-[calc(50%+1rem)] before:top-3 before:h-0.5 before:rounded-full before:bg-input before:transition-colors before:duration-300 before:content-['']",
            index > 0 && step.done && 'before:bg-primary',
          )}
        >
          <span
            className={cn(
              'mx-auto grid size-6 place-items-center rounded-full',
              step.done ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground',
            )}
          >
            {step.done && <Check aria-hidden="true" className="size-3.5" />}
          </span>
          <p
            className={cn('mt-2 text-[0.8125rem] font-bold', !step.done && 'text-muted-foreground')}
          >
            {step.label}
            {!step.done && <span className="sr-only"> (pendiente)</span>}
          </p>
          <p className="text-xs text-muted-foreground">
            {step.done && step.date ? formatDayMonth(step.date) : ' '}
          </p>
        </li>
      ))}
    </ol>
  )
}
