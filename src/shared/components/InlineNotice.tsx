import { CircleAlert, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'

const TONES = {
  warning: { text: 'text-warning', icon: TriangleAlert },
  error: { text: 'text-destructive', icon: CircleAlert },
} as const

/** Icon and text in one line, under the thing it explains. `warning` can be fixed, `error` blocks. */
export function InlineNotice({
  tone,
  children,
  className,
}: {
  tone: keyof typeof TONES
  children: ReactNode
  className?: string
}) {
  const { text, icon: Icon } = TONES[tone]
  return (
    <p className={cn('flex gap-1.5 text-[0.8125rem] font-semibold', text, className)}>
      <Icon aria-hidden="true" className="mt-px size-4 shrink-0" />
      <span className="text-pretty">{children}</span>
    </p>
  )
}
