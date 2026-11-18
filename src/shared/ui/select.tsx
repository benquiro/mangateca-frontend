import { ChevronDown } from 'lucide-react'
import type * as React from 'react'

import { cn } from '@/shared/lib/utils'

interface SelectProps extends React.ComponentProps<'select'> {
  /** `toolbar`: compact, for filters and sorting. `field`: full width, same look as `Input` (forms). */
  variant?: 'toolbar' | 'field'
}

/** Native `<select>` with its own arrow. Labels belong to the caller (`<label htmlFor>`). */
export function Select({ className, children, variant = 'toolbar', ...props }: SelectProps) {
  const field = variant === 'field'
  return (
    <span className={cn('relative', field ? 'block w-full' : 'inline-block')}>
      <select
        data-slot="select"
        className={cn(
          'h-9 appearance-none rounded-md bg-card ps-3 pe-9 text-sm font-semibold shadow-border transition-[box-shadow] duration-150',
          'hover:shadow-border-hover focus-visible:ring-4 focus-visible:ring-foreground/10 focus-visible:outline-none',
          'disabled:opacity-40',
          field &&
            'w-full border border-input bg-background font-normal shadow-none hover:shadow-none disabled:opacity-50 aria-invalid:border-destructive',
          field ? 'h-10' : null,
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
      />
    </span>
  )
}
