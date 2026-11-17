
export interface ChangePasswordRequest {
  /** @minLength 1 */
  currentPassword: string;
  /**
     * Como máximo 72 bytes UTF-8; distinta de la actual.
     * @minLength 8
     * @maxLength 64
     */
  newPassword: string;
}
