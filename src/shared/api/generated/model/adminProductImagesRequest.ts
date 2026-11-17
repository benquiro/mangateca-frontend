import type { Item } from './item';

export interface AdminProductImagesRequest {
  /**
     * Imágenes adicionales en el orden de la galería (hasta 10); `[]` la vacía
     * @minItems 0
     * @maxItems 10
     */
  images: Item[];
}
