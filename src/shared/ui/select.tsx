import { ChevronDown } from 'lucide-react'
import type * as React from 'react'

import { cn } from '@/shared/lib/utils'

/** Native `<select>` with its own arrow. Labels belong to the caller (`<label htmlFor>`). */
export function Select({ className, children, ...props }: React.ComponentProps<'select'>) {
  return (
    <span className="relative inline-block">
      <select
        data-slot="select"
        className={cn(
          'h-9 appearance-none rounded-md bg-card ps-3 pe-9 text-sm font-semibold shadow-border transition-[box-shadow] duration-150',
          'hover:shadow-border-hover focus-visible:ring-4 focus-visible:ring-foreground/10 focus-visible:outline-none',
          'disabled:opacity-40',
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
