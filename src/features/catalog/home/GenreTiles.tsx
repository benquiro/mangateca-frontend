import { Link } from 'react-router'

import { useGetProductFacets } from '@/shared/api/generated/endpoints/products/products'
import { Skeleton } from '@/shared/ui/skeleton'

import { CoverFan } from './CoverFan'
import { TILE_TINT, titlesLabel } from './queries'

const GENRE_TILES = 6

/** "Encuentra tu género": the genres with most titles, each with its count. Hidden if it fails. */
export function GenreTiles() {
  const facets = useGetProductFacets()
  if (facets.isPending) {
    return (
      <div aria-hidden="true" className="mt-20">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="mt-3 h-7 w-56" />
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: GENRE_TILES }, (_, index) => (
            <Skeleton key={index} className="h-44" />
          ))}
        </div>
      </div>
    )
  }
  // The API already sends them by count, from most to fewest.
  const genres = (facets.data?.genres ?? []).slice(0, GENRE_TILES)
  if (genres.length === 0) return null
  return (
    <section className="mt-20" aria-labelledby="genres-title">
      <div className="mb-6">
        <p className="text-xs font-bold tracking-widest text-brand-ink uppercase">Explora</p>
        <h2 id="genres-title" className="mt-1.5 text-2xl font-bold tracking-tight">
          Encuentra tu género
        </h2>
      </div>
      <ul role="list" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {genres.map((genre) => {
          const count = genre.count ?? 0
          return (
            <li key={genre.id}>
              <Link
                to={`/catalog?genreId=${genre.id}`}
                style={TILE_TINT}
                className="group relative flex h-44 overflow-hidden rounded-xl bg-card p-6 shadow-border transition-shadow duration-150 hover:shadow-border-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                <div className="relative z-10">
                  <h3 className="text-lg font-bold">{genre.name}</h3>
                  <p className="mt-4 text-xs font-bold text-brand-ink tabular-nums">
                    {titlesLabel(count)}
                  </p>
                </div>
                <CoverFan filters={{ genreId: genre.id }} size="sm" />
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
