
export type PaymentAttemptResponseResult = typeof PaymentAttemptResponseResult[keyof typeof PaymentAttemptResponseResult];


export const PaymentAttemptResponseResult = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  DECLINED: 'DECLINED',
} as const;
