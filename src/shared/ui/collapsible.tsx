import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'

/** `<details>` with a bold title and an arrow that turns 180° when it opens. */
export function Collapsible({
  title,
  defaultOpen = false,
  className,
  children,
}: {
  title: string
  defaultOpen?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <details open={defaultOpen} className={cn('group py-1', className)}>
      <summary className="flex cursor-pointer list-none items-center justify-between rounded-md py-3 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown
          aria-hidden="true"
          className="size-4 text-muted-foreground transition-[rotate] duration-200 ease-(--ease-out-soft) group-open:rotate-180"
        />
      </summary>
      {children}
    </details>
  )
}
