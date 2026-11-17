
/**
 * @minLength 1
 * @pattern payment
 */
export type PaymentNotificationType = typeof PaymentNotificationType[keyof typeof PaymentNotificationType];


export const PaymentNotificationType = {
  payment: 'payment',
} as const;
