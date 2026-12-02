import type { TypeTitleCountResponse } from './typeTitleCountResponse';

/**
 * Ficha pública de un autor
 */
export interface AuthorProfileResponse {
  /**
     * Biografía; nula si no se ha completado
     * @nullable
     */
  biography?: string | null;
  id?: string;
  /**
     * Imagen https; nula si no se ha completado
     * @nullable
     */
  imageUrl?: string | null;
  name?: string;
  /** Productos con estado PUBLISHED de este autor */
  publishedTitleCount?: number;
  /** Títulos publicados por tipo; solo los tipos con al menos un título. */
  titlesByType?: TypeTitleCountResponse[];
}
