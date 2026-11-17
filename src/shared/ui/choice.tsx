import { Check } from 'lucide-react'
import type * as React from 'react'

import { cn } from '@/shared/lib/utils'

interface ChoiceProps extends Omit<React.ComponentProps<'input'>, 'type' | 'children'> {
  label: string
}

const BOX =
  'peer size-4 shrink-0 cursor-pointer appearance-none bg-card shadow-[inset_0_0_0_1px_var(--input)] transition-colors duration-150 checked:bg-primary checked:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

function Choice({
  type,
  label,
  className,
  ...props
}: ChoiceProps & { type: 'checkbox' | 'radio' }) {
  return (
    <label className={cn('group flex cursor-pointer items-center gap-2.5 text-sm', className)}>
      <span className="relative grid size-4 shrink-0 place-items-center">
        <input
          type={type}
          className={cn(BOX, type === 'radio' ? 'rounded-full' : 'rounded-sm')}
          {...props}
        />
        {type === 'checkbox' ? (
          <Check
            aria-hidden="true"
            strokeWidth={3}
            className="pointer-events-none absolute size-3 text-primary-foreground opacity-0 peer-checked:opacity-100"
          />
        ) : (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute size-1.5 rounded-full bg-primary-foreground opacity-0 peer-checked:opacity-100"
          />
        )}
      </span>
      <span className="flex-1 truncate text-foreground/85 group-hover:text-foreground">
        {label}
      </span>
    </label>
  )
}

/** 16px square, `--primary` when checked. */
export function Checkbox(props: ChoiceProps) {
  return <Choice type="checkbox" {...props} />
}

/** 16px round, single choice. */
export function Radio(props: ChoiceProps) {
  return <Choice type="radio" {...props} />
}
