import { TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'

// The prototype's tones with the alert triangle in both (guide, "Componentes"; D1).
const TONES = {
  warning: 'text-inline-warning',
  error: 'text-inline-error',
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
  return (
    <p className={cn('flex gap-1.5 text-[0.8125rem] font-semibold', TONES[tone], className)}>
      <TriangleAlert aria-hidden="true" className="mt-px size-4 shrink-0" />
      <span className="text-pretty">{children}</span>
    </p>
  )
}
