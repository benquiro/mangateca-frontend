import { useQueryClient } from '@tanstack/react-query'

import {
  getAdminListReviewsQueryKey,
  useAdminChangeReviewStatus,
} from '@/shared/api/generated/endpoints/admin-reviews/admin-reviews'
import type { AdminReviewResponse, ReviewStatusRequest } from '@/shared/api/generated/model'

/**
 * The call that hides or shows a review. The lists of reviews (the page and the hidden total share
 * the key prefix) are read again whatever the answer: a success changed them and a conflict
 * (`review-status-conflict`) means the screen was out of date. The error still reaches the caller.
 */
export function useReviewActions() {
  const queryClient = useQueryClient()
  const change = useAdminChangeReviewStatus()

  async function apply(review: AdminReviewResponse, data: ReviewStatusRequest) {
    try {
      await change.mutateAsync({ reviewId: review.id ?? '', data })
    } finally {
      void queryClient.invalidateQueries({ queryKey: getAdminListReviewsQueryKey() })
    }
  }

  return {
    busy: change.isPending,
    hide: (review: AdminReviewResponse, reason: string) =>
      apply(review, { status: 'HIDDEN', reason }),
    show: (review: AdminReviewResponse) => apply(review, { status: 'VISIBLE' }),
  }
}
