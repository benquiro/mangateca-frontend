import type { RatingSummaryResponse } from '@/shared/api/generated/model'
import { cn } from '@/shared/lib/utils'

const ROW =
  'grid grid-cols-[4.5rem_1fr_2.5rem] items-center gap-3 rounded-md px-2 py-1.5 text-[0.8125rem]'

/**
 * One row per star, 5 to 1, with a bar and the share of ratings. With `onSelect` each row is a
 * button that filters the reviews by that many stars; pressing the chosen one again clears it.
 */
export function RatingDistribution({
  rating,
  selected,
  onSelect,
}: {
  rating: RatingSummaryResponse
  selected?: number
  onSelect?: (stars: number | undefined) => void
}) {
  const total = rating.count ?? 0
  const rows = [5, 4, 3, 2, 1].map((stars) => {
    const count = rating.distribution?.find((entry) => entry.stars === stars)?.count ?? 0
    return { stars, count, percent: total > 0 ? Math.round((count / total) * 100) : 0 }
  })
  return (
    <ul aria-label="Distribución de valoraciones" className="mt-6 space-y-1">
      {rows.map(({ stars, count, percent }) => {
        const label = `${stars} ${stars === 1 ? 'estrella' : 'estrellas'}`
        const content = (
          <>
            <span className="text-start text-muted-foreground">{label}</span>
            <span aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-muted">
              <span
                className="block h-full rounded-full bg-star transition-[width] duration-600 ease-(--ease-out-soft)"
                style={{ width: `${percent}%` }}
              />
            </span>
            <span className="text-end text-muted-foreground tabular-nums">{percent}%</span>
          </>
        )
        return (
          <li key={stars}>
            {onSelect ? (
              <button
                type="button"
                aria-pressed={selected === stars}
                aria-label={`Ver las reseñas de ${label} (${count})`}
                disabled={count === 0 && selected !== stars}
                onClick={() => onSelect(selected === stars ? undefined : stars)}
                className={cn(
                  ROW,
                  'w-full transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-60 aria-pressed:bg-muted aria-pressed:font-semibold',
                )}
              >
                {content}
              </button>
            ) : (
              <div className={ROW}>{content}</div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
