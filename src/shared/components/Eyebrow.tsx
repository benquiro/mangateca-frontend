import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'

/** Small uppercase line over a section title (guide: 12px, 700, tracking 0.08em, `--brand-ink`). */
export function Eyebrow({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <p className={cn('text-xs font-bold tracking-[0.08em] text-brand-ink uppercase', className)}>
      {children}
    </p>
  )
}
