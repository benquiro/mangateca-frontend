import { CircleAlert, Info, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'

const TONES = {
  error: { box: 'bg-destructive/10 text-destructive', icon: CircleAlert },
  warning: { box: 'bg-warning/10 text-warning', icon: TriangleAlert },
  info: { box: 'bg-accent text-brand-ink', icon: Info },
  neutral: { box: 'bg-muted text-muted-foreground', icon: Info },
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
  const { box, icon: Icon } = TONES[tone]

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn('flex gap-2.5 rounded-lg p-3 text-[0.8125rem]', box, className)}
    >
      <Icon aria-hidden="true" className="mt-px size-4 shrink-0" />
      <div className="min-w-0 flex-1 text-pretty">{children}</div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
