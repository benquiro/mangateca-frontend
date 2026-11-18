import { Link } from 'react-router'

import type { SeriesResponse } from '@/shared/api/generated/model'
import { ProductCover } from '@/shared/domain/product/ProductCover'
import { cn } from '@/shared/lib/utils'

import { seriesMeta } from './series'

/**
 * Volume 1 with two darker covers behind it, like a pile (guide, "Tarjeta de serie"). The back
 * covers are darkened with a `color-mix` layer, not a CSS filter; inside a `.group` link they
 * spread a little on hover and focus.
 */
export function SeriesStack({
  coverUrl,
  className,
}: {
  coverUrl?: string | null
  className?: string
}) {
  const back =
    'absolute inset-0 transition-[translate] duration-400 ease-(--ease-out-soft) motion-reduce:transition-none'
  return (
    <div aria-hidden="true" className={cn('relative w-[76%]', className)}>
      <div
        className={cn(
          back,
          'z-0 translate-x-[25%] scale-[0.86] group-hover:translate-x-[33%] group-focus-visible:translate-x-[33%]',
        )}
      >
        <ProductCover coverUrl={coverUrl} className="w-full" />
        <span className="absolute inset-0 bg-[color-mix(in_oklab,black_45%,transparent)]" />
      </div>
      <div
        className={cn(
          back,
          'z-[1] translate-x-[13%] scale-[0.93] group-hover:translate-x-[17%] group-focus-visible:translate-x-[17%]',
        )}
      >
        <ProductCover coverUrl={coverUrl} className="w-full" />
        <span className="absolute inset-0 bg-[color-mix(in_oklab,black_25%,transparent)]" />
      </div>
      <ProductCover
        coverUrl={coverUrl}
        className="relative z-[2] w-full shadow-[6px_0_10px_-6px_oklch(0_0_0/0.35)]"
      />
    </div>
  )
}

/** Series card of the index, the author and the publisher pages: stack, name and "Manga · 41 tomos". */
export function SeriesCard({ series }: { series: SeriesResponse }) {
  return (
    <Link
      to={`/series/${series.id}`}
      className="group block rounded-md focus-visible:ring-4 focus-visible:ring-foreground/10 focus-visible:outline-none"
    >
      <SeriesStack coverUrl={series.coverUrl} />
      <h3 className="mt-3 line-clamp-1 text-sm font-semibold underline-offset-4 group-hover:underline">
        {series.name}
      </h3>
      <p className="mt-0.5 text-[0.8125rem] text-muted-foreground">{seriesMeta(series)}</p>
    </Link>
  )
}
