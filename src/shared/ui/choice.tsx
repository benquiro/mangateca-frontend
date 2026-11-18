import { Check } from 'lucide-react'
import type * as React from 'react'

import { cn } from '@/shared/lib/utils'

interface ChoiceProps extends Omit<React.ComponentProps<'input'>, 'type' | 'children'> {
  label: string
}

const BOX =
  'peer size-4 shrink-0 cursor-pointer appearance-none bg-card shadow-[inset_0_0_0_1px_var(--input)] transition-colors duration-150 ease-out checked:bg-primary checked:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

// Prototype `.check`: the mark grows from nothing in 150ms.
const MARK =
  'pointer-events-none absolute size-3 scale-0 text-primary-foreground transition-[scale] duration-150 ease-(--ease-out-soft) peer-checked:scale-100'

/** The box with its mark, without a label: for cards that are the label themselves. */
export function ChoiceControl({
  type,
  className,
  ...props
}: Omit<React.ComponentProps<'input'>, 'type' | 'children'> & { type: 'checkbox' | 'radio' }) {
  return (
    <span className="relative grid size-4 shrink-0 place-items-center">
      <input
        type={type}
        className={cn(BOX, type === 'radio' ? 'rounded-full' : 'rounded-sm', className)}
        {...props}
      />
      {type === 'checkbox' ? (
        <Check aria-hidden="true" strokeWidth={3} className={MARK} />
      ) : (
        <span
          aria-hidden="true"
          className={cn(MARK, 'size-1.5 rounded-full bg-primary-foreground')}
        />
      )}
    </span>
  )
}

function Choice({
  type,
  label,
  className,
  ...props
}: ChoiceProps & { type: 'checkbox' | 'radio' }) {
  return (
    <label className={cn('group flex cursor-pointer items-center gap-2.5 text-sm', className)}>
      <ChoiceControl type={type} {...props} />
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
