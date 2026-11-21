import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { toUserMessage } from '@/shared/api/errors'
import { listProductReviews } from '@/shared/api/generated/endpoints/reviews/reviews'
import type { ListProductReviewsSort, RatingSummaryResponse } from '@/shared/api/generated/model'
import { Eyebrow } from '@/shared/components/Eyebrow'
import { Reveal } from '@/shared/components/Reveal'
import { SortSelect } from '@/shared/components/SortSelect'
import { Stars } from '@/shared/domain/product/Stars'
import { RatingDistribution } from '@/shared/domain/review/RatingDistribution'
import { ReviewItem } from '@/shared/domain/review/ReviewItem'
import { formatRating, pluralize } from '@/shared/lib/format'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'

const REVIEWS_PAGE_SIZE = 4

const SORT_OPTIONS = [
  { value: 'createdAt,desc', label: 'Más recientes' },
  { value: 'rating,desc', label: 'Mejor valoradas' },
  { value: 'rating,asc', label: 'Peor valoradas' },
] as const

/** Average, distribution and the reviews of a product, 4 at a time, in the order the reader picks. */
export function ReviewsSection({
  productId,
  rating,
}: {
  productId: string
  rating: RatingSummaryResponse
}) {
  const [sort, setSort] = useState<ListProductReviewsSort>('createdAt,desc')
  const [stars, setStars] = useState<number>()
  const reviews = useInfiniteQuery({
    queryKey: ['product-reviews', productId, sort, stars],
    initialPageParam: 0,
    placeholderData: keepPreviousData,
    queryFn: ({ pageParam }) =>
      listProductReviews(productId, {
        page: pageParam,
        size: REVIEWS_PAGE_SIZE,
        sort,
        rating: stars,
      }),
    getNextPageParam: (last) => {
      const number = last.page?.number ?? 0
      return number + 1 < (last.page?.totalPages ?? 0) ? number + 1 : undefined
    },
  })
  const list = reviews.data?.pages.flatMap((page) => page.content ?? []) ?? []
  const count = rating.count ?? 0

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="mt-20 scroll-mt-6">
      <Reveal>
        <Eyebrow>Opiniones de lectores</Eyebrow>
        <h2 id="reviews-title" className="mt-1.5 text-2xl font-bold tracking-tight">
          Valoraciones
        </h2>
        <div className="mt-8 grid items-start gap-12 md:grid-cols-[18rem_1fr]">
          {count > 0 && (
            <div>
              <div className="flex items-end gap-3">
                <p className="text-5xl leading-none font-extrabold tabular-nums">
                  {formatRating(rating.average ?? 0)}
                </p>
                <div className="pb-1">
                  <Stars value={rating.average ?? 0} size="lg" />
                  <p className="mt-1 text-[0.8125rem] text-muted-foreground">
                    {pluralize(count, 'valoración', 'valoraciones')}
                  </p>
                </div>
              </div>
              <RatingDistribution rating={rating} selected={stars} onSelect={setStars} />
            </div>
          )}
          <div className="min-w-0 md:col-start-2">
            {reviews.isError ? (
              <Alert
                tone="error"
                action={
                  <Button size="sm" variant="secondary" onClick={() => void reviews.refetch()}>
                    Reintentar
                  </Button>
                }
              >
                {toUserMessage(reviews.error, { intent: 'load' })}
              </Alert>
            ) : reviews.isPending ? (
              <p className="py-12 text-center text-sm text-muted-foreground" aria-busy="true">
                Cargando reseñas…
              </p>
            ) : list.length === 0 && stars === undefined ? (
              <p className="py-12 text-center text-sm text-muted-foreground">
                Aún no hay reseñas de este producto.
              </p>
            ) : (
              <>
                <div className="flex items-center justify-between gap-4 border-b pb-4">
                  <p className="text-sm text-muted-foreground" aria-live="polite">
                    {pluralize(
                      reviews.data?.pages[0]?.page?.totalElements ?? list.length,
                      'reseña',
                      'reseñas',
                    )}
                    {stars !== undefined &&
                      ` de ${stars} ${stars === 1 ? 'estrella' : 'estrellas'}`}
                  </p>
                  <SortSelect
                    value={sort}
                    options={SORT_OPTIONS}
                    onChange={(value) => setSort(value as ListProductReviewsSort)}
                  />
                </div>
                {list.length === 0 ? (
                  <p className="py-12 text-center text-sm text-muted-foreground">
                    No hay reseñas de {stars} {stars === 1 ? 'estrella' : 'estrellas'}.
                  </p>
                ) : (
                  <ul className="divide-y">
                    {list.map((review) => (
                      <ReviewItem key={review.id} review={review} />
                    ))}
                  </ul>
                )}
                {reviews.hasNextPage && (
                  <div className="mt-6 flex justify-center">
                    <Button
                      variant="secondary"
                      busy={reviews.isFetchingNextPage}
                      busyLabel="Cargando…"
                      onClick={() => void reviews.fetchNextPage()}
                    >
                      Ver más reseñas
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </Reveal>
    </section>
  )
}
