
/**
 * Colección editorial publicada, sin sus productos
 */
export interface CollectionSummaryResponse {
  /** @nullable */
  description?: string | null;
  /**
     * Imagen https
     * @nullable
     */
  imageUrl?: string | null;
  /** Posición de visualización; el listado va por posición y luego por slug */
  position?: number;
  /** Identificador legible, único */
  slug?: string;
  title?: string;
}
