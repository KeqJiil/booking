import { IOutboxDataView } from '@/infrastructure/repo/outbox/interfaces/outbox.interface';
import { PaymentId } from '@modules/billing/domain/typedId/paymentId';
import { IBillingEventNames } from '@modules/billing/domain/events/billingEventTypes';
import { IBillingEventPayloads } from '@modules/billing/domain/events/BillingEventPayloads';

export type IOutboxBillingViewData = IOutboxDataView<
  IBillingEventNames,
  IBillingEventPayloads,
  PaymentId
>;
