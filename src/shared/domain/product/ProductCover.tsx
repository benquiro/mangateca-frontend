import { BookOpen } from 'lucide-react'

import { cn } from '@/shared/lib/utils'

const SIZES = {
  thumb: 'w-10',
  sm: 'w-20',
  md: 'w-36',
  lg: 'w-56',
} as const

interface ProductCoverProps {
  /** `null` or missing: the product has no cover, so a neutral box takes its place. */
  coverUrl?: string | null
  size?: keyof typeof SIZES
  /** Sold out or withdrawn products fade. */
  dimmed?: boolean
  className?: string
  /** A content image (product gallery): it is announced with this text instead of hidden. */
  alt?: string
  onError?: () => void
  imageClassName?: string
}

/**
 * Cover in 2:3 with square corners and a 1px inner outline in black at 10% (guide, "Radios" and
 * "Profundidad"). Decorative: the product name always sits next to it.
 */
export function ProductCover({
  coverUrl,
  size = 'sm',
  dimmed = false,
  className,
  alt,
  onError,
  imageClassName,
}: ProductCoverProps) {
  return (
    <div
      aria-hidden={alt === undefined || undefined}
      className={cn(
        'relative aspect-[2/3] shrink-0 overflow-hidden bg-muted',
        "after:pointer-events-none after:absolute after:inset-0 after:outline-1 after:-outline-offset-1 after:outline-(--image-outline) after:content-['']",
        SIZES[size],
        dimmed && 'opacity-50',
        className,
      )}
    >
      {coverUrl ? (
        <img
          src={coverUrl}
          alt={alt ?? ''}
          loading="lazy"
          onError={onError}
          className={cn('size-full object-cover', imageClassName)}
        />
      ) : (
        <span className="grid size-full place-items-center text-muted-foreground">
          <BookOpen className="size-1/3" />
        </span>
      )}
    </div>
  )
}
