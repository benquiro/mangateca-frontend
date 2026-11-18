import { Star } from 'lucide-react'

import { formatRating } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'

const SIZES = { sm: 'size-3.5', md: 'size-4', lg: 'size-5' } as const

function StarRow({ size, className }: { size: keyof typeof SIZES; className: string }) {
  return (
    <span className={cn('flex w-max', className)}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star key={index} className={cn('shrink-0 fill-current', SIZES[size])} />
      ))}
    </span>
  )
}

/**
 * Read-only stars filled up to `value` (4.8 leaves the last one almost full), named for screen
 * readers ("4,8 de 5 estrellas"). Stars only exist on the product page and reviews, never on cards.
 */
export function Stars({ value, size = 'md' }: { value: number; size?: keyof typeof SIZES }) {
  const filled = Math.min(5, Math.max(0, value)) * 20
  return (
    <span
      role="img"
      aria-label={`${formatRating(value)} de 5 estrellas`}
      className="relative inline-flex"
    >
      <StarRow size={size} className="text-border" />
      <span className="absolute inset-y-0 start-0 overflow-hidden" style={{ width: `${filled}%` }}>
        <StarRow size={size} className="text-star" />
      </span>
    </span>
  )
}
