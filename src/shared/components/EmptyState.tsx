import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'

interface EmptyStateProps {
  /**
   * `card`: icon in a circle inside a card (lists). `page`: a larger icon, no card.
   * `inline`: only text (sub-lists). `no-results`: no icon, for filtered lists.
   */
  variant?: 'card' | 'page' | 'inline' | 'no-results'
  icon?: LucideIcon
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
          <Icon aria-hidden="true" className="size-5" />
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
