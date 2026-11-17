
export interface SubscribeRequest {
  /**
     * @minLength 0
     * @maxLength 254
     * @pattern [^@\s]+@[^@\s]+\.[^@\s]+
     */
  email: string;
}
