import type * as React from 'react'

import { cn } from '@/shared/lib/utils'

/** Multi-line field with the same frame as `Input`. The height comes from `rows`. */
export function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        'w-full resize-y rounded-md border border-input bg-background px-3 py-2.5 text-sm leading-relaxed transition-[box-shadow,border-color] duration-150',
        'placeholder:text-muted-foreground focus-visible:ring-4 focus-visible:ring-foreground/10 focus-visible:outline-none',
        'disabled:opacity-40 aria-invalid:border-destructive',
        className,
      )}
      {...props}
    />
  )
}
