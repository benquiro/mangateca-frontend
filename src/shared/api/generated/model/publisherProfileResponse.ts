
/**
 * Ficha pública de una editorial
 */
export interface PublisherProfileResponse {
  /**
     * Descripción; nula si no se ha completado
     * @nullable
     */
  description?: string | null;
  id?: string;
  /**
     * Imagen https; nula si no se ha completado
     * @nullable
     */
  imageUrl?: string | null;
  name?: string;
  /** Productos con estado PUBLISHED de esta editorial */
  publishedTitleCount?: number;
}
