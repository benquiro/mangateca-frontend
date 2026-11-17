
/**
 * HIDDEN oculta la reseña (exige `reason`); VISIBLE la vuelve a mostrar (prohíbe `reason`).
 */
export type ReviewStatusRequestStatus = typeof ReviewStatusRequestStatus[keyof typeof ReviewStatusRequestStatus];


export const ReviewStatusRequestStatus = {
  VISIBLE: 'VISIBLE',
  HIDDEN: 'HIDDEN',
} as const;
