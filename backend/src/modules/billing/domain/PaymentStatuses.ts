export const paymentStatuses = {
  PENDING: 'PENDING',
  SUCCEEDED: 'SUCCEEDED',
  FAILED: 'FAILED',
  REFUNDED: 'REFUNDED',
} as const;

export type IPaymentStatuses =
  (typeof paymentStatuses)[keyof typeof paymentStatuses];
