
/**
 * Credencial del carrito de invitado que se fusiona
 */
export interface MergeGuestCartRequest {
  /**
     * La misma credencial devuelta al crear el carrito de invitado.
     * @minLength 43
     * @maxLength 43
     * @pattern [A-Za-z0-9_-]{43}
     */
  guestCartToken: string;
}
