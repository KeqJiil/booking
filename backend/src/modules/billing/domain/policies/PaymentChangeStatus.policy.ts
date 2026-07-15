import {
  IPaymentStatuses,
  paymentStatuses,
} from '@modules/billing/domain/PaymentStatuses';

const paymentTransitions: Record<IPaymentStatuses, IPaymentStatuses[]> = {
  PENDING: ['SUCCEEDED', 'FAILED'],
  SUCCEEDED: ['REFUNDED'],
  FAILED: [],
  REFUNDED: [],
};

export class PaymentChangeStatusPolicy {
  static isAllowed(
    currentStatus: IPaymentStatuses,
    nextStatus: IPaymentStatuses,
  ) {
    return paymentTransitions[currentStatus].includes(
      paymentStatuses[nextStatus],
    );
  }
}
