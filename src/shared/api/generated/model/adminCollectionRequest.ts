
export interface AdminCollectionRequest {
  /**
     * @minLength 0
     * @maxLength 2000
     * @nullable
     */
  description?: string | null;
  /**
     * Imagen: dirección https
     * @nullable
     * @pattern ^https://\S+$
     */
  imageUrl?: string | null;
  /**
     * Posición de visualización (0 o mayor)
     * @minimum 0
     */
  position: number;
  /**
     * Identificador legible único: minúsculas, dígitos y guiones
     * @minLength 0
     * @maxLength 80
     * @pattern ^[a-z0-9]+(-[a-z0-9]+)*$
     */
  slug: string;
  /**
     * @minLength 0
     * @maxLength 150
     */
  title: string;
}
