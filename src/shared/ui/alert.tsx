import { TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'

// The prototype's tones and the same alert triangle in all of them (guide, "Componentes"; D1).
const TONES = {
  error: 'bg-notice-error-bg text-notice-error',
  warning: 'bg-notice-warning-bg text-notice-warning',
  info: 'bg-accent text-notice-info',
  neutral: 'bg-muted text-muted-foreground',
} as const

interface AlertProps {
  tone?: keyof typeof TONES
  /** Button or link at the end of the block, for example "Recargar". */
  action?: ReactNode
  className?: string
  children: ReactNode
}

/** Block with an icon for messages that affect a whole form or screen. Errors are announced. */
export function Alert({ tone = 'info', action, className, children }: AlertProps) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn('flex gap-2.5 rounded-lg p-3 text-[0.8125rem]', TONES[tone], className)}
    >
      <TriangleAlert aria-hidden="true" className="mt-px size-4 shrink-0" />
      <div className="min-w-0 flex-1 text-pretty">{children}</div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
