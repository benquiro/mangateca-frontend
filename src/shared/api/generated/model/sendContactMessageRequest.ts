import type { SendContactMessageRequestSubject } from './sendContactMessageRequestSubject';

export interface SendContactMessageRequest {
  /**
     * @minLength 0
     * @maxLength 254
     * @pattern [^@\s]+@[^@\s]+\.[^@\s]+
     */
  email: string;
  /**
     * @minLength 0
     * @maxLength 5000
     */
  message: string;
  /**
     * @minLength 0
     * @maxLength 100
     */
  name: string;
  /**
     * Pedido relacionado, si aplica. Solo con sesión y de un pedido del usuario; sin sesión se ignora.
     * @nullable
     */
  orderId?: string | null;
  /**
     * Producto relacionado, si aplica. Debe existir en el catálogo.
     * @nullable
     */
  productId?: string | null;
  subject: SendContactMessageRequestSubject;
  /**
     * Campo trampa anti-spam; omitir o enviar vacío.
     * @minLength 0
     * @maxLength 500
     * @nullable
     */
  website?: string | null;
}
