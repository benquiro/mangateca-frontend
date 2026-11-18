import type * as React from 'react'

import { cn } from '@/shared/lib/utils'

interface InputProps extends Omit<React.ComponentProps<'input'>, 'prefix'> {
  /** Decorative icon at the start (a magnifier in search fields). */
  icon?: React.ReactNode
  /** Short text before the value, for example `$`. */
  prefix?: string
  className?: string
}

export function Input({ icon, prefix, className, type = 'text', ...props }: InputProps) {
  return (
    <span className="group relative block w-full">
      {icon && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-foreground [&_svg]:size-[1.125rem]"
        >
          {icon}
        </span>
      )}
      {prefix && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground"
        >
          {prefix}
        </span>
      )}
      <input
        data-slot="input"
        type={type}
        className={cn(
          'h-10 w-full rounded-md border border-input bg-background px-3 text-sm transition-[box-shadow,border-color] duration-150',
          'placeholder:text-muted-foreground focus-visible:ring-4 focus-visible:ring-foreground/10 focus-visible:outline-none',
          'disabled:opacity-40 aria-invalid:border-destructive',
          icon && 'ps-10',
          prefix && 'ps-6',
          className,
        )}
        {...props}
      />
    </span>
  )
}
