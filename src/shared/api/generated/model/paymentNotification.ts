import type { PaymentNotificationData } from './paymentNotificationData';
import type { PaymentNotificationType } from './paymentNotificationType';

export interface PaymentNotification {
  action?: string;
  data: PaymentNotificationData;
  /**
     * @minLength 1
     * @pattern payment
     */
  type: PaymentNotificationType;
}
