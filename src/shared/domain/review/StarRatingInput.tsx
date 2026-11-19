import { Star } from 'lucide-react'
import { useId, useState } from 'react'

import { cn } from '@/shared/lib/utils'

import { RATING_LABELS } from './rating-labels'

interface StarRatingInputProps {
  value: number
  onChange: (rating: number) => void
  error?: string
}

/** "Calificación": five radios drawn as large stars, with a preview while the pointer is over them. */
export function StarRatingInput({ value, onChange, error }: StarRatingInputProps) {
  const name = useId()
  const errorId = `${name}-error`
  const [hover, setHover] = useState(0)
  const shown = hover || value

  return (
    <fieldset>
      <legend className="mb-1.5 text-[0.8125rem] font-semibold">Calificación</legend>
      <div className="flex items-center gap-3">
        <div className="-ms-1.5 flex" onPointerLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((rating) => (
            <label
              key={rating}
              onPointerEnter={() => setHover(rating)}
              className="grid size-10 cursor-pointer place-items-center rounded-md has-[input:focus-visible]:outline-2 has-[input:focus-visible]:-outline-offset-2 has-[input:focus-visible]:outline-ring motion-safe:active:scale-[0.88]"
            >
              <input
                type="radio"
                name={name}
                value={rating}
                checked={value === rating}
                onChange={() => onChange(rating)}
                aria-label={`${rating} ${rating === 1 ? 'estrella' : 'estrellas'}: ${RATING_LABELS[rating]}`}
                aria-describedby={error ? errorId : undefined}
                className="sr-only"
              />
              <Star
                aria-hidden="true"
                strokeWidth={1.5}
                className={cn(
                  'size-7 transition-[fill,color] duration-150 ease-out',
                  rating <= shown
                    ? 'fill-current text-star'
                    : 'fill-transparent text-muted-foreground',
                )}
              />
            </label>
          ))}
        </div>
        <p
          aria-hidden="true"
          className={cn('text-sm font-semibold', !shown && 'text-muted-foreground')}
        >
          {shown ? RATING_LABELS[shown] : 'Elige de 1 a 5'}
        </p>
      </div>
      {error && (
        <p id={errorId} className="mt-1.5 text-xs font-semibold text-destructive">
          {error}
        </p>
      )}
    </fieldset>
  )
}
