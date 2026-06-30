export const billingEventTypes = {
  REFUND_REQUEST: 'REFUND_REQUEST',
  REFUND_SUCCESS: 'REFUND_SUCCESS',
  REFUND_FAILED: 'REFUND_FAILED',
  PAYMENT_CREATED: 'PAYMENT_CREATED',
  PAYMENT_FAILED: 'PAYMENT_FAILED',
  PAYMENT_SUCCESS: 'PAYMENT_SUCCESS',
} as const;

export type IBillingEventNames =
  (typeof billingEventTypes)[keyof typeof billingEventTypes];
