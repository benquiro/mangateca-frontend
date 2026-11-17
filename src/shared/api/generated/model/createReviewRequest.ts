
export interface CreateReviewRequest {
  /**
     * Opcional. Se recorta antes de validar; en blanco equivale a ausente.
     * @minLength 0
     * @maxLength 2000
     */
  comment?: string;
  /** Producto recibido que se reseña. */
  productId: string;
  /**
     * Calificación en estrellas.
     * @minimum 1
     * @maximum 5
     */
  rating: number;
  /**
     * Opcional. Título de la reseña; se recorta antes de validar y en blanco equivale a ausente.
     * @minLength 0
     * @maxLength 100
     */
  title?: string;
}
