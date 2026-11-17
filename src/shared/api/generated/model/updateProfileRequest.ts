
export interface UpdateProfileRequest {
  /**
     * Se recorta; ausente o null se conserva.
     * @minLength 1
     * @maxLength 100
     * @nullable
     */
  displayName?: string | null;
  /**
     * Debe estar ausente o ser null.
     * @nullable
     */
  email?: string | null;
  /**
     * Debe estar ausente o ser null.
     * @nullable
     */
  enabled?: boolean | null;
  /**
     * Formato internacional (+ y 8 a 15 dígitos; se ignoran espacios, guiones, puntos y paréntesis). Ausente o null se conserva; vacío lo elimina.
     * @nullable
     */
  phone?: string | null;
  /**
     * Debe estar ausente o ser null.
     * @nullable
     */
  role?: string | null;
}
