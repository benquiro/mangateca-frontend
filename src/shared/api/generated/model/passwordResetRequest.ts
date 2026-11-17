
export interface PasswordResetRequest {
  /**
     * 8-64 caracteres y como máximo 72 bytes en UTF-8.
     * @minLength 8
     * @maxLength 64
     */
  newPassword: string;
  /** Token del enlace de recuperación (43 caracteres Base64 URL). */
  token: string;
}
