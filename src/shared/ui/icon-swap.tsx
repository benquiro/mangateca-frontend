import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'

const layer =
  'col-start-1 row-start-1 grid place-items-center transition-[opacity,scale,filter] duration-300 ease-(--ease-out-soft) motion-reduce:transition-none'
const hidden = 'scale-25 opacity-0 blur-[4px]'

/**
 * Two icons stacked in one cell (prototype `.swap`): the entering one grows from 0.25, fades in
 * and loses a 4px blur in 300ms. `active` shows `on`; the hidden icon is `aria-hidden`.
 */
export function IconSwap({
  active,
  on,
  off,
  className,
}: {
  active: boolean
  on: ReactNode
  off: ReactNode
  className?: string
}) {
  return (
    <span className={cn('inline-grid', className)}>
      <span aria-hidden={active || undefined} className={cn(layer, active && hidden)}>
        {off}
      </span>
      <span aria-hidden={!active || undefined} className={cn(layer, !active && hidden)}>
        {on}
      </span>
    </span>
  )
}
