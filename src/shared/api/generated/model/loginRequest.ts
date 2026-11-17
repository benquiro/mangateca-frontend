
export interface LoginRequest {
  /**
     * @minLength 0
     * @maxLength 254
     */
  email: string;
  /**
     * @minLength 0
     * @maxLength 128
     */
  password: string;
}
