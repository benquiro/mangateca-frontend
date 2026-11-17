import type { ReceivePaymentNotificationType } from './receivePaymentNotificationType';

export type ReceivePaymentNotificationParams = {
  /**
   * Id del pago en la pasarela; es el valor firmado.
   * @maxLength 64
   */
  'data.id': string;
  type?: ReceivePaymentNotificationType;
};
