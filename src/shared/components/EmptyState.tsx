import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'

interface EmptyStateProps {
  /**
   * `card`: icon in a circle inside a card (lists). `page`: a larger icon, no card.
   * `inline`: only text (sub-lists). `no-results`: no icon, for filtered lists.
   * `illustration`: a decorative `illustration` over a dotted card (the empty cart).
   */
  variant?: 'card' | 'page' | 'inline' | 'no-results' | 'illustration'
  icon?: LucideIcon
  /** Decorative art for `illustration` (`aria-hidden`), about 176px high. */
  illustration?: ReactNode
  title: string
  children?: ReactNode
  /** One action: a button or a link. */
  action?: ReactNode
  className?: string
}

/** Nothing to show: says why in one sentence and offers one way forward. */
export function EmptyState({
  variant = 'card',
  icon: Icon,
  illustration,
  title,
  children,
  action,
  className,
}: EmptyStateProps) {
  if (variant === 'inline') {
    return (
      <p className={cn('text-sm text-muted-foreground', className)}>
        <span className="font-semibold text-foreground">{title}</span>
        {children && <> {children}</>}
      </p>
    )
  }
  if (variant === 'illustration') {
    return (
      <div
        className={cn(
          'relative overflow-hidden rounded-2xl bg-card px-8 py-16 text-center surface',
          className,
        )}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 [background-image:radial-gradient(var(--accent)_1.5px,transparent_2px)] [mask-image:radial-gradient(ellipse_at_center,black_0%,transparent_70%)] [background-size:14px_14px]"
        />
        <div className="relative">{illustration}</div>
        <h2 className="relative mt-6 text-xl font-bold">{title}</h2>
        {children && (
          <p className="relative mx-auto mt-2 max-w-md text-[0.9375rem] text-pretty text-muted-foreground">
            {children}
          </p>
        )}
        {action && <div className="relative mt-7">{action}</div>}
      </div>
    )
  }
  const circle = variant === 'page' ? 'size-14' : 'size-12'
  return (
    <div
      className={cn(
        'px-8 py-16 text-center',
        variant === 'card' && 'rounded-2xl bg-card shadow-border',
        className,
      )}
    >
      {Icon && variant !== 'no-results' && (
        <span
          className={cn(
            'mx-auto grid place-items-center rounded-full bg-accent text-brand-ink',
            circle,
          )}
        >
          <Icon aria-hidden="true" className="size-[1.125rem]" />
        </span>
      )}
      <h2 className={cn('text-lg font-bold', Icon && variant !== 'no-results' && 'mt-5')}>
        {title}
      </h2>
      {children && (
        <p className="mx-auto mt-1.5 max-w-sm text-sm text-pretty text-muted-foreground">
          {children}
        </p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
