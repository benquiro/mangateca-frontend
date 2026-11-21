import type { TypeTitleCountResponse } from './typeTitleCountResponse';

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
  /** Títulos publicados por tipo; solo los tipos con al menos un título. */
  titlesByType?: TypeTitleCountResponse[];
}
