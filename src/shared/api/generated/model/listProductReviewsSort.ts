
export type ListProductReviewsSort = typeof ListProductReviewsSort[keyof typeof ListProductReviewsSort];


export const ListProductReviewsSort = {
  'createdAt,desc': 'createdAt,desc',
  'rating,desc': 'rating,desc',
  'rating,asc': 'rating,asc',
} as const;
