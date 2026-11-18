import type { RatingSummaryResponse } from '@/shared/api/generated/model'

/**
 * One row per star, 5 to 1, with a bar and the share of ratings. Read-only: the API cannot
 * filter reviews by stars, so a row is not a button (see `backend-pendiente.md`).
 */
export function RatingDistribution({ rating }: { rating: RatingSummaryResponse }) {
  const total = rating.count ?? 0
  const rows = [5, 4, 3, 2, 1].map((stars) => {
    const count = rating.distribution?.find((entry) => entry.stars === stars)?.count ?? 0
    return { stars, percent: total > 0 ? Math.round((count / total) * 100) : 0 }
  })
  return (
    <ul aria-label="Distribución de valoraciones" className="mt-6 space-y-1">
      {rows.map(({ stars, percent }) => (
        <li
          key={stars}
          className="grid grid-cols-[4.5rem_1fr_2.5rem] items-center gap-3 rounded-md px-2 py-1.5 text-[0.8125rem]"
        >
          <span className="text-muted-foreground">
            {stars} {stars === 1 ? 'estrella' : 'estrellas'}
          </span>
          <span aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-muted">
            <span
              className="block h-full rounded-full bg-star transition-[width] duration-600 ease-(--ease-out-soft)"
              style={{ width: `${percent}%` }}
            />
          </span>
          <span className="text-end text-muted-foreground tabular-nums">{percent}%</span>
        </li>
      ))}
    </ul>
  )
}
