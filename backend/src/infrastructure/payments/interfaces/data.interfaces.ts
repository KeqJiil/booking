export interface IPaymentMetadata {
  bookingId: string;
  userId: string;
  paymentId: string;
}

export interface IJobWebhookData {
  userId: string;
  bookingId: string;
  paymentId: string;
  paymentIntentId: string;
  currency: string;
  amount: number;
  reason: string | null;
}

export interface IRefundSuccess {
  paymentId: string;
  paymentIntentId: string;
  amount: number;
}

export interface IRefundFailure {
  paymentId: string;
  reason: string | null;
}
