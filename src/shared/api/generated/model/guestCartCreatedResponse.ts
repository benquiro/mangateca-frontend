import type { CartResponse } from './cartResponse';

/**
 * Carrito de invitado recién creado
 */
export interface GuestCartCreatedResponse {
  cart: CartResponse;
  /**
     * Credencial opaca (32 bytes en Base64 URL). Se devuelve solo aquí: se envía en la cabecera `Guest-Cart-Token` y en el cuerpo de la fusión.
     * @minLength 43
     * @maxLength 43
     */
  guestCartToken: string;
}
