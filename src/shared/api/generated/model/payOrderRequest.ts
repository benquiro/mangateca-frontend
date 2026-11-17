
export interface PayOrderRequest {
  /**
     * Medio de pago para la pasarela simulada. `tok_declined` se rechaza siempre. Nunca se almacena ni se devuelve.
     * @minLength 0
     * @maxLength 100
     */
  paymentToken: string;
}
