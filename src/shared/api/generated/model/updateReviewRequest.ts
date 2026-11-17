
export interface UpdateReviewRequest {
  /**
     * Opcional. Se recorta antes de validar; ausente o en blanco borra el comentario anterior.
     * @minLength 0
     * @maxLength 2000
     */
  comment?: string;
  /**
     * Calificación en estrellas.
     * @minimum 1
     * @maximum 5
     */
  rating: number;
  /**
     * Opcional. Se recorta antes de validar; ausente o en blanco borra el título anterior.
     * @minLength 0
     * @maxLength 100
     */
  title?: string;
}
