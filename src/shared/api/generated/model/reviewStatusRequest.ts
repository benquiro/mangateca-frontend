import type { ReviewStatusRequestStatus } from './reviewStatusRequestStatus';

export interface ReviewStatusRequest {
  /**
     * Obligatorio con HIDDEN; no se admite con VISIBLE. Se recorta antes de validar.
     * @minLength 1
     * @maxLength 500
     */
  reason?: string;
  /** HIDDEN oculta la reseña (exige `reason`); VISIBLE la vuelve a mostrar (prohíbe `reason`). */
  status: ReviewStatusRequestStatus;
}
