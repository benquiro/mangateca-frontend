
export interface PasswordRecoveryRequest {
  /**
     * Se recorta y se compara sin distinguir capitalización.
     * @minLength 0
     * @maxLength 254
     */
  email: string;
}
