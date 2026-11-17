
export interface AdminAuthorProfileRequest {
  /**
     * Biografía, hasta 2.000 caracteres
     * @nullable
     */
  biography?: string | null;
  /**
     * Imagen: dirección https
     * @minLength 0
     * @maxLength 2048
     * @nullable
     * @pattern ^https://\S+$
     */
  imageUrl?: string | null;
}
