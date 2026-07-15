export interface ICreateSessionPayment {
  userId: string;
  bookingId: string;
  paymentId: string;
  amount: number;
  idempotencyKey: string;
  customerId: string;
}

export interface IPaymentSessionResult {
  sessionId: string;
  paymentUrl: string;
}
