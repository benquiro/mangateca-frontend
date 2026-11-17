import { cva, type VariantProps } from 'class-variance-authority'
import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-sm font-bold whitespace-nowrap',
  {
    variants: {
      tone: {
        brand: 'bg-primary text-primary-foreground',
        danger: 'bg-destructive text-white',
        warning: 'bg-white text-warning',
        'danger-soft': 'bg-white text-destructive',
        neutral: 'bg-muted text-muted-foreground',
      },
      size: { sm: 'px-1.5 py-0.5 text-[0.6875rem]', md: 'px-2 py-1 text-xs' },
    },
    defaultVariants: { tone: 'neutral', size: 'sm' },
  },
)

export type BadgeProps = VariantProps<typeof badgeVariants> & {
  className?: string
  children: ReactNode
}

/** Text label; the tone never carries the meaning alone. */
export function Badge({ tone, size, className, children }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone, size }), className)}>{children}</span>
}
