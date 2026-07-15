import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import {
  IJobWebhookData,
  IRefundFailure,
  IRefundSuccess,
} from 'src/infrastructure/payments/interfaces/data.interfaces';
import { BillingService } from '../../application/billing.service';
import {
  billingEventTypes,
  IBillingEventNames,
} from '@modules/billing/domain/events/billingEventTypes';

@Processor('payments')
export class PaymentsQueueHandler extends WorkerHost {
  constructor(private readonly billingService: BillingService) {
    super();
  }

  async process(job: Job) {
    switch (job.name as IBillingEventNames) {
      case billingEventTypes.PAYMENT_SUCCESS: {
        const data = job.data as IJobWebhookData;
        await this.billingService.successPayment(
          data.paymentId,
          data.paymentIntentId,
        );

        break;
      }
      case billingEventTypes.PAYMENT_FAILED: {
        const data = job.data as IJobWebhookData;
        await this.billingService.failPayment(data.paymentId, null);
        break;
      }
      case billingEventTypes.REFUND_SUCCESS: {
        const data = job.data as IRefundSuccess;
        await this.billingService.refundSuccess(
          data.paymentId,
          data.paymentIntentId,
        );
        break;
      }
      case billingEventTypes.REFUND_FAILED: {
        const data = job.data as IRefundFailure;
        await this.billingService.refundFailure(data.paymentId, data.reason);
        break;
      }
    }
  }
}
