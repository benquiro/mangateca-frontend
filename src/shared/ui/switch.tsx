import type * as React from 'react'

import { cn } from '@/shared/lib/utils'

interface SwitchProps extends Omit<React.ComponentProps<'input'>, 'type' | 'role' | 'children'> {
  /** Visible text; the whole row toggles the switch. */
  label: string
  /** Optional second line under the label, in grey. */
  description?: string
}

/** Yes/no filter: a native checkbox exposed as `role="switch"` (36×20px, `--primary` when on). */
export function Switch({ label, description, className, checked, ...props }: SwitchProps) {
  return (
    <label
      className={cn('flex cursor-pointer items-center justify-between gap-3 text-sm', className)}
    >
      {description ? (
        <span>
          <span className="block font-semibold">{label}</span>
          <span className="mt-0.5 block text-[0.8125rem] text-muted-foreground">{description}</span>
        </span>
      ) : (
        <span className="font-medium">{label}</span>
      )}
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        aria-checked={checked}
        className={cn(
          'relative h-5 w-9 shrink-0 cursor-pointer appearance-none rounded-full bg-input transition-colors duration-200 ease-out',
          "before:absolute before:start-0.5 before:top-0.5 before:size-4 before:rounded-full before:bg-white before:shadow-[0_1px_2px_oklch(0_0_0/0.2)] before:transition-[translate] before:duration-200 before:ease-(--ease-out-soft) before:content-['']",
          'checked:bg-primary checked:before:translate-x-4',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
          'disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50',
        )}
        {...props}
      />
    </label>
  )
}
