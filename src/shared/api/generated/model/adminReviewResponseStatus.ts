
export type AdminReviewResponseStatus = typeof AdminReviewResponseStatus[keyof typeof AdminReviewResponseStatus];


export const AdminReviewResponseStatus = {
  VISIBLE: 'VISIBLE',
  HIDDEN: 'HIDDEN',
} as const;
