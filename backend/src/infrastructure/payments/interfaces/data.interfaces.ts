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
