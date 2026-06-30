import { PaymentIntendId } from '@modules/billing/domain/typedId/paymentIntend.id';

export type IBillingEventPayloads =
  | IRefundFailedPayload
  | IRefundRequestPayload
  | IRefundSucceededPayload
  | IPaymentFailedPayload
  | IPaymentCreatedPayload
  | IPaymentSucceededPayload;

export interface IRefundRequestPayload {
  paymentIntendId: PaymentIntendId;
  idempotencyKey: string;
}

export interface IRefundSucceededPayload {
  bookingId: string;
  userId: string;
  amount: number;
  paymentIntendId: PaymentIntendId;
}

export interface IRefundFailedPayload {
  userId: string;
  bookingId: string;
  paymentIntendId: PaymentIntendId;
  reason: string | null;
}

export interface IPaymentCreatedPayload {
  bookingId: string;
  userId: string;
  amount: number;
  currency: string;
}

export interface IPaymentSucceededPayload {
  bookingId: string;
  userId: string;
  amount: number;
  currency: string;
  providerPaymentId: string;
}

export interface IPaymentFailedPayload {
  bookingId: string;
  userId: string;
  reason: string | null;
}
