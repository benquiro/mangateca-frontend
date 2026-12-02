import { Eye, EyeOff } from 'lucide-react'
import { Link } from 'react-router'

import type { AdminReviewResponse } from '@/shared/api/generated/model'
import { ProductCover } from '@/shared/domain/product/ProductCover'
import { Stars } from '@/shared/domain/product/Stars'
import { formatDate } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'

/** A review in the moderation list: what was said, by whom, and the button that hides or shows it. */
export function ReviewRow({
  review,
  disabled,
  onHide,
  onShow,
}: {
  review: AdminReviewResponse
  disabled: boolean
  onHide: () => void
  onShow: () => void
}) {
  const hidden = review.status === 'HIDDEN'
  return (
    <li
      className={cn('flex flex-col gap-3 px-5 py-4 sm:flex-row sm:gap-4', hidden && 'bg-muted/50')}
    >
      <ProductCover coverUrl={review.coverUrl} size="thumb" className="max-sm:hidden" />
      <div className="min-w-0 flex-1 text-[0.8125rem]">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <Link
            to={`/admin/products/${review.productId}`}
            className="font-semibold hover:underline"
          >
            {review.productTitle}
          </Link>
          <Stars value={review.rating ?? 0} size="sm" />
          {hidden && (
            <span className="inline-flex h-5 items-center rounded-full bg-muted px-2 text-[0.6875rem] font-bold text-muted-foreground ring-1 ring-border">
              Oculta
            </span>
          )}
        </div>
        <div className={cn(hidden && 'text-muted-foreground')}>
          {review.title && <p className="mt-2 font-semibold">{review.title}</p>}
          <p className={cn('max-w-[65ch] leading-relaxed', review.title ? 'mt-0.5' : 'mt-2')}>
            {review.comment}
          </p>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {review.authorDisplayName} · {formatDate(review.createdAt ?? '')}
          {review.editedAt && ' · editada'}
        </p>
        {hidden && (
          <p className="mt-2 flex items-start gap-1.5 text-xs text-muted-foreground">
            <EyeOff aria-hidden="true" className="mt-px size-3.5 shrink-0" />
            <span>
              Oculta el {formatDate(review.hiddenAt ?? '')}
              {review.hiddenByEmail && ` por ${review.hiddenByEmail}`}: «{review.hiddenReason}»
            </span>
          </p>
        )}
      </div>
      <div className="sm:shrink-0">
        {hidden ? (
          <Button
            variant="secondary"
            size="sm"
            aria-label={`Mostrar reseña de ${review.productTitle}`}
            disabled={disabled}
            onClick={onShow}
          >
            <Eye aria-hidden="true" />
            Mostrar
          </Button>
        ) : (
          <Button
            variant="secondary"
            size="sm"
            aria-label={`Ocultar reseña de ${review.productTitle}`}
            disabled={disabled}
            onClick={onHide}
          >
            <EyeOff aria-hidden="true" />
            Ocultar
          </Button>
        )}
      </div>
    </li>
  )
}
