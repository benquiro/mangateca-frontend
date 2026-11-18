import { Check } from 'lucide-react'

import type { PublicReviewResponse } from '@/shared/api/generated/model'
import { Stars } from '@/shared/domain/product/Stars'
import { formatDate } from '@/shared/lib/format'

/** A review: stars, title (optional), author, date, "Compra verificada" and the text. */
export function ReviewItem({ review }: { review: PublicReviewResponse }) {
  return (
    <li className="py-6">
      <div className="flex items-center gap-3">
        <Stars value={review.rating ?? 0} size="sm" />
        {review.title && <h3 className="text-sm font-bold">{review.title}</h3>}
      </div>
      <p className="mt-1.5 flex flex-wrap items-center gap-x-2 text-[0.8125rem] text-muted-foreground">
        <span className="font-semibold text-foreground">{review.authorDisplayName}</span>
        {review.createdAt && (
          <>
            <span aria-hidden="true">·</span>
            <span>{formatDate(review.createdAt)}</span>
          </>
        )}
        {review.verifiedPurchase && (
          <>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-semibold text-brand-ink">
              <Check aria-hidden="true" className="size-3.5" />
              Compra verificada
            </span>
          </>
        )}
      </p>
      {review.comment && (
        <p className="mt-3 max-w-prose text-[0.9375rem] leading-relaxed text-pretty whitespace-pre-line text-foreground/85">
          {review.comment}
        </p>
      )}
    </li>
  )
}
