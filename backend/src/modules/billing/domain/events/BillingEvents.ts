import { DomainEvent } from '@/common/domainEvents/BasicDomain.event';
import {
  IPaymentCreatedPayload,
  IPaymentFailedPayload,
  IPaymentSucceededPayload,
  IRefundFailedPayload,
  IRefundRequestPayload,
  IRefundSucceededPayload,
} from '@modules/billing/domain/events/BillingEventPayloads';
import { PaymentId } from '@modules/billing/domain/typedId/paymentId';
import {
  billingEventTypes,
  IBillingEventNames,
} from '@modules/billing/domain/events/billingEventTypes';

export class RefundRequested extends DomainEvent<
  IRefundRequestPayload,
  PaymentId,
  IBillingEventNames
> {
  public constructor(aggregateId: PaymentId, payload: IRefundRequestPayload) {
    super(aggregateId, billingEventTypes.REFUND_REQUEST, payload);
  }
}

export class RefundFailed extends DomainEvent<
  IRefundFailedPayload,
  PaymentId,
  IBillingEventNames
> {
  public constructor(aggregateId: PaymentId, payload: IRefundFailedPayload) {
    super(aggregateId, billingEventTypes.REFUND_FAILED, payload);
  }
}

export class RefundSucceeded extends DomainEvent<
  IRefundSucceededPayload,
  PaymentId,
  IBillingEventNames
> {
  public constructor(aggregateId: PaymentId, payload: IRefundSucceededPayload) {
    super(aggregateId, billingEventTypes.REFUND_SUCCESS, payload);
  }
}

export class PaymentCreated extends DomainEvent<
  IPaymentCreatedPayload,
  PaymentId,
  IBillingEventNames
> {
  public constructor(aggregateId: PaymentId, payload: IPaymentCreatedPayload) {
    super(aggregateId, billingEventTypes.PAYMENT_CREATED, payload);
  }
}

export class PaymentFailed extends DomainEvent<
  IPaymentFailedPayload,
  PaymentId,
  IBillingEventNames
> {
  public constructor(aggregateId: PaymentId, payload: IPaymentFailedPayload) {
    super(aggregateId, billingEventTypes.PAYMENT_FAILED, payload);
  }
}

export class PaymentSucceeded extends DomainEvent<
  IPaymentSucceededPayload,
  PaymentId,
  IBillingEventNames
> {
  public constructor(
    aggregateId: PaymentId,
    payload: IPaymentSucceededPayload,
  ) {
    super(aggregateId, billingEventTypes.PAYMENT_SUCCESS, payload);
  }
}
