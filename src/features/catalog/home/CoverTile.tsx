import type { ReactNode } from 'react'
import { Link } from 'react-router'

import type { ListProductsParams } from '@/shared/api/generated/model'
import { cn } from '@/shared/lib/utils'

import { CoverFan } from './CoverFan'
import type { Tint } from './tints'

/** The two sizes of the prototype: the type tile and the smaller genre tile. */
const SIZES = {
  type: { box: 'p-6 sm:h-52 sm:p-7', wash: [16, 70], fan: 'md' },
  genre: { box: 'p-5 sm:h-44 sm:p-6', wash: [14, 65], fan: 'sm' },
} as const

/**
 * Link tile with a wash of `tint` and the best sellers' covers fanned out in its corner. The
 * `children` are the text (title, line, count) and sit above the covers.
 */
export function CoverTile({
  to,
  tint,
  size,
  filters,
  children,
}: {
  to: string
  tint: Tint
  size: keyof typeof SIZES
  /** What picks the covers: a type or a genre. */
  filters: Pick<ListProductsParams, 'type' | 'genreId'>
  children: ReactNode
}) {
  const { box, wash, fan } = SIZES[size]
  return (
    <Link
      to={to}
      style={{
        backgroundImage: `linear-gradient(135deg, color-mix(in oklab, var(--tint-${tint}) ${wash[0]}%, var(--card)), var(--card) ${wash[1]}%)`,
      }}
      className={cn(
        'group relative flex overflow-hidden rounded-xl bg-card shadow-border transition-shadow duration-200 hover:shadow-border-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring',
        box,
      )}
    >
      <div className="relative z-10 flex flex-col">{children}</div>
      <CoverFan filters={filters} size={fan} />
    </Link>
  )
}
