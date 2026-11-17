import type { AddressRequestRegion } from './addressRequestRegion';

export interface AddressRequest {
  /**
     * @minLength 0
     * @maxLength 100
     */
  commune: string;
  /**
     * Depto., oficina.
     * @minLength 0
     * @maxLength 100
     * @nullable
     */
  complement?: string | null;
  makeDefault?: boolean;
  /**
     * Formato internacional (+ y 8 a 15 dígitos; se ignoran espacios, guiones, puntos y paréntesis).
     * @minLength 1
     */
  phone: string;
  /**
     * @nullable
     * @pattern ^[0-9]{7}$
     */
  postalCode?: string | null;
  /**
     * @minLength 0
     * @maxLength 100
     */
  recipient: string;
  /**
     * Código ISO 3166-2:CL sin prefijo.
     * @minLength 1
     * @pattern AP|TA|AN|AT|CO|VS|RM|LI|ML|NB|BI|AR|LR|LL|AI|MA
     */
  region: AddressRequestRegion;
  /**
     * Calle y número.
     * @minLength 0
     * @maxLength 150
     */
  street: string;
}
