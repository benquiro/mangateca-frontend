import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'

const COLS = {
  4: 'lg:grid-cols-4',
  5: 'lg:grid-cols-5',
  6: 'lg:grid-cols-6',
} as const

/** Grid of `<li>` cards: 2 columns on a phone, 3 on a tablet, `cols` on a desktop. */
export function ProductGrid({
  cols = 4,
  loading = false,
  label,
  children,
}: {
  cols?: keyof typeof COLS
  /** New results are on their way: the old ones fade instead of jumping. */
  loading?: boolean
  label?: string
  children: ReactNode
}) {
  return (
    <ul
      role="list"
      aria-label={label}
      aria-busy={loading || undefined}
      className={cn(
        'grid grid-cols-2 gap-x-4 gap-y-8 transition-opacity duration-200 ease-out sm:grid-cols-3 sm:gap-x-6 sm:gap-y-10',
        COLS[cols],
        loading && 'opacity-40',
      )}
    >
      {children}
    </ul>
  )
}
