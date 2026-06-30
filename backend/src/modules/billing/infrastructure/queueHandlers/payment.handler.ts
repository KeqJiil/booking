import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { IJobWebhookData } from 'src/infrastructure/payments/interfaces/data.interfaces';
import { IPaymentConsts } from 'src/common/constants/paymentConsts';
import { BillingService } from '../../application/billing.service';

@Processor('payments')
export class PaymentsQueueHandler extends WorkerHost {
  constructor(private readonly billingService: BillingService) {
    super();
  }

  async process(job: Job) {
    const data = job.data as IJobWebhookData;
    switch (job.name as IPaymentConsts) {
      case 'payment_success': {
        await this.billingService.successPayment(
          data.paymentId,
          data.paymentIntentId,
        );

        break;
      }
      case 'payment_failed': {
        await this.billingService.failPayment(data.paymentId, null);
        break;
      }
    }
  }
}
