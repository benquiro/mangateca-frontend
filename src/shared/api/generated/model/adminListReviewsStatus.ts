
export type AdminListReviewsStatus = typeof AdminListReviewsStatus[keyof typeof AdminListReviewsStatus] | null;


export const AdminListReviewsStatus = {
  VISIBLE: 'VISIBLE',
  HIDDEN: 'HIDDEN',
} as const;
