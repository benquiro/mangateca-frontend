
export interface AdminClassificationResponse {
  /**
     * Biografía del autor; nula si no la tiene y siempre nula en editoriales y géneros.
     * @nullable
     */
  biography?: string | null;
  /**
     * Descripción de la editorial; nula si no la tiene y siempre nula en autores y géneros.
     * @nullable
     */
  description?: string | null;
  id?: string;
  /**
     * Imagen https del autor o la editorial; nula si no la tiene.
     * @nullable
     */
  imageUrl?: string | null;
  name?: string;
  productCount?: number;
}
