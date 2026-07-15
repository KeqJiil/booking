import { PaymentId } from '@modules/billing/domain/typedId/paymentId';
import { IPaymentStatuses } from '@modules/billing/domain/PaymentStatuses';

export interface IPaymentData {
  id: PaymentId;
  status: IPaymentStatuses;
  amount: number;
  currency: 'usd';
  providerPaymentId: string | null;
  createdAt: Date;
  userId: string;
  bookingId: string;
}

export interface IPaymentCreationData {
  id: PaymentId;
  amount: number;
  currency: 'usd';
  userId: string;
  bookingId: string;
}

export interface IPaymentView {
  userId: string;
  bookingId: string;
  amount: number;
  currency: string;
  id: string;
  createdAt: Date;
}

export interface IBillingRepo {
  getUserPayments(userId: string): Promise<IPaymentView[]>;
  getPaymentByIdView(id: string): Promise<IPaymentView | null>;
  getPaymentById(id: PaymentId): Promise<IPaymentData | null>;
  createPayment(paymentData: IPaymentCreationData): Promise<string>;
  paymentSuccess(
    paymentId: PaymentId,
    providerPaymentId: string,
  ): Promise<IPaymentData>;
  paymentFail(paymentId: PaymentId): Promise<IPaymentData>;
  paymentRefund(paymentId: PaymentId): Promise<IPaymentData>;
  revertRefund(paymentId: PaymentId): Promise<IPaymentData>;
}

export interface IPaymentDbData {
  id: string;
  status: IPaymentStatuses;
  amount: number;
  currency: 'usd';
  providerPaymentId: string | null;
  updatedAt: Date;
  createdAt: Date;
  userId: string;
  bookingId: string;
}
