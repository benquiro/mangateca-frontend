
export type MyReviewResponseStatus = typeof MyReviewResponseStatus[keyof typeof MyReviewResponseStatus];


export const MyReviewResponseStatus = {
  VISIBLE: 'VISIBLE',
  HIDDEN: 'HIDDEN',
} as const;
