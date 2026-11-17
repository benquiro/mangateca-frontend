
/**
 * Espacios externos recortados; un campo obligatorio vacío o en blanco => 400.
 */
export interface ShippingAddress {
  /**
     * Departamento, referencias.
     * @maxLength 150
     * @nullable
     */
  additionalInfo?: string | null;
  /**
     * @minLength 1
     * @maxLength 80
     */
  commune: string;
  /**
     * @minLength 1
     * @maxLength 20
     */
  phone: string;
  /**
     * @minLength 1
     * @maxLength 100
     */
  recipient: string;
  /**
     * @minLength 1
     * @maxLength 80
     */
  region: string;
  /**
     * Calle y número.
     * @minLength 1
     * @maxLength 150
     */
  street: string;
}
