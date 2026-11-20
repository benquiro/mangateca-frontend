import type * as React from 'react'

import { cn } from '@/shared/lib/utils'

interface ChoicePillProps extends Omit<React.ComponentProps<'input'>, 'type' | 'children'> {
  /** `radio`: one of a few, in equal-width boxes (type). `checkbox`: several, as pills (genres). */
  type: 'radio' | 'checkbox'
  label: string
}

/** A native radio or checkbox drawn as a pill or a box; the input stays in the tab order, invisible. */
export function ChoicePill({ type, label, className, ...props }: ChoicePillProps) {
  const box = type === 'radio'
  return (
    <label
      className={cn(
        'relative inline-flex cursor-pointer items-center justify-center bg-card font-semibold shadow-border transition-[background-color,box-shadow,color] duration-150 hover:shadow-border-hover',
        'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring',
        box
          ? 'h-10 flex-1 rounded-md text-sm has-checked:shadow-[0_0_0_2px_var(--foreground)]'
          : 'h-8 rounded-full px-3 text-[0.8125rem] has-checked:bg-foreground has-checked:text-background has-checked:shadow-none',
        className,
      )}
    >
      <input type={type} className="absolute inset-0 opacity-0" {...props} />
      {label}
    </label>
  )
}
