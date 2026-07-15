import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Inject } from '@nestjs/common';
import { Job } from 'bullmq';
import {
  OUTBOX_REPO,
  STRIPE_PAYMENT_CLIENT,
  UOW,
} from 'src/common/constants/providerConstants';
import type { IPaymentService } from 'src/infrastructure/payments/interfaces/paymentService.interface';
import { IBillingEventNames } from '../../domain/events/billingEventTypes';
import { PaymentId } from '../../domain/typedId/paymentId';
import { OutboxRepository } from '@/infrastructure/repo/outbox/repo/outbox.repository';
import { IOutboxBillingViewData } from '@modules/billing/application/abstractions/BillingOutboxData';
import {
  IBillingEventPayloads,
  IRefundRequestPayload,
} from '@modules/billing/domain/events/BillingEventPayloads';
import type { IUoW } from '@/infrastructure/Uow/UoW.interface';

@Processor('billing')
export class BillingQueueHandler extends WorkerHost {
  constructor(
    @Inject(STRIPE_PAYMENT_CLIENT) private paymentService: IPaymentService,
    @Inject(OUTBOX_REPO)
    private outbox: OutboxRepository<
      IBillingEventNames,
      IBillingEventPayloads,
      PaymentId
    >,
    @Inject(UOW) private readonly uow: IUoW,
  ) {
    super();
  }

  async process(job: Job) {
    const data = job.data as IOutboxBillingViewData;
    switch (data.type) {
      case 'REFUND_REQUEST': {
        const payload = data.payload as IRefundRequestPayload;
        await this.paymentService.handleRefund(
          payload.paymentIntendId.toString(),
          payload.idempotencyKey,
        );
        await this.uow.run(async () => {
          await this.outbox.markSucceeded(data.id);
        });
        break;
      }
    }
  }
}
// is deprecated
