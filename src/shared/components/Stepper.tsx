import { Check } from 'lucide-react'
import { Link } from 'react-router'

import { cn } from '@/shared/lib/utils'

export interface Step {
  label: string
  state: 'done' | 'current' | 'upcoming'
  /** A finished step with a destination is a link back to it. */
  to?: string
  /** Accessible name of that link, for example "Volver al carrito". */
  linkLabel?: string
}

const DOT = 'grid size-6 place-items-center rounded-full text-xs tabular-nums'

/** Steps of the purchase joined by a line: finished ones show a check, the current one `aria-current`. */
export function Stepper({ steps, label }: { steps: Step[]; label: string }) {
  return (
    <ol aria-label={label} className="flex items-center gap-3 text-sm">
      {steps.flatMap((step, index) => {
        const done = step.state === 'done'
        const current = step.state === 'current'
        const dot = done ? (
          <span aria-hidden="true" className={cn(DOT, 'bg-accent text-brand-ink')}>
            <Check strokeWidth={2} className="size-3.5" />
          </span>
        ) : (
          <span
            aria-hidden="true"
            className={cn(
              DOT,
              current ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground',
            )}
          >
            {index + 1}
          </span>
        )
        const item = (
          <li
            key={step.label}
            aria-current={current ? 'step' : undefined}
            className={cn(
              'flex items-center gap-2 font-semibold',
              current ? 'text-foreground' : 'text-muted-foreground',
            )}
          >
            {done && step.to ? (
              <Link
                to={step.to}
                aria-label={step.linkLabel}
                className="flex items-center gap-2 rounded-md underline-offset-4 hover:text-foreground hover:underline"
              >
                {dot}
                {step.label}
              </Link>
            ) : (
              <>
                {dot}
                {step.label}
              </>
            )}
          </li>
        )
        return index === 0
          ? [item]
          : [
              <li key={`${step.label}-line`} aria-hidden="true" className="h-px w-8 bg-input" />,
              item,
            ]
      })}
    </ol>
  )
}
