
export interface RegisterRequest {
  /**
     * Longitud valida tras recortar espacios.
     * @minLength 0
     * @maxLength 100
     */
  displayName: string;
  /**
     * Se recorta y se compara sin distinguir capitalizacion.
     * @minLength 0
     * @maxLength 254
     */
  email: string;
  /**
     * 8-64 caracteres y como maximo 72 bytes en UTF-8.
     * @minLength 8
     * @maxLength 64
     */
  password: string;
  /**
     * Debe estar ausente o ser null. Cualquier valor produce 400.
     * @nullable
     */
  role?: string | null;
}
