import { useGetProductFacets } from '@/shared/api/generated/endpoints/products/products'
import { SectionHeader } from '@/shared/components/SectionHeader'
import { Skeleton } from '@/shared/ui/skeleton'

import { CoverTile } from './CoverTile'
import { titlesLabel } from './queries'
import { genreTint } from './tints'

const GENRE_TILES = 6

const GRID = 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3'

/** "Encuentra tu género": the genres with most titles, each with its count. Hidden if it fails. */
export function GenreTiles() {
  const facets = useGetProductFacets()
  if (facets.isPending) {
    return (
      <div aria-hidden="true" className="mt-20">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="mt-3 h-7 w-56" />
        <div className={`mt-6 ${GRID}`}>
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
        <SectionHeader eyebrow="Explora" title="Encuentra tu género" titleId="genres-title" />
      </div>
      <ul role="list" className={GRID}>
        {genres.map((genre, index) => (
          <li key={genre.id}>
            <CoverTile
              to={`/catalog?genreId=${genre.id}`}
              tint={genreTint(index)}
              size="genre"
              filters={{ genreId: genre.id ? [genre.id] : undefined }}
            >
              <h3 className="text-lg font-bold">{genre.name}</h3>
              <p className="mt-1 text-xs font-bold text-brand-ink tabular-nums">
                {titlesLabel(genre.count ?? 0)}
              </p>
            </CoverTile>
          </li>
        ))}
      </ul>
    </section>
  )
}
