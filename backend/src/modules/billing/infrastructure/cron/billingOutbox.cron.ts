import { Inject, Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Logger } from 'nestjs-pino';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { eventNames } from 'src/common/constants/eventnames';
import { OUTBOX_REPO, UOW } from 'src/common/constants/providerConstants';
import { IBillingEventNames } from '../../domain/events/billingEventTypes';
import { OutboxRepository } from 'src/infrastructure/repo/outbox/repo/outbox.repository';
import { PaymentId } from '../../domain/typedId/paymentId';
import type { IUoW } from 'src/infrastructure/Uow/UoW.interface';
import { IOutboxBillingViewData } from '@modules/billing/application/abstractions/BillingOutboxData';
import { IBillingEventPayloads } from '@modules/billing/domain/events/BillingEventPayloads';

@Injectable()
export class BillingRefundPending {
  constructor(
    private readonly logger: Logger,
    @Inject(OUTBOX_REPO)
    private readonly outbox: OutboxRepository<
      IBillingEventNames,
      IBillingEventPayloads,
      PaymentId
    >,
    @Inject(UOW) private readonly uow: IUoW,
    @InjectQueue('billing') private billingQueue: Queue,
  ) {}

  @Cron(CronExpression.EVERY_10_MINUTES)
  async handlePendingOutboxed() {
    this.logger.log('Billing Refund cron started');
    const outboxes = await this.outbox.getOutbox('PENDING');
    for (const task of outboxes) {
      try {
        await this.processTask(task);
      } catch (error) {
        this.logger.error(
          { err: error, taskId: task.id },
          'Failed to move outbox task to BullMQ',
        );
      }
    }
  }

  @Cron(CronExpression.EVERY_10_MINUTES)
  async handleProcessingOutboxes() {
    this.logger.log('Billing Refund Processing cron started');
    const retryable: IOutboxBillingViewData[] = [];
    await this.uow.run(async () => {
      const outboxes = await this.outbox.getExpiredProcessing();
      for (const outbox of outboxes) {
        if (outbox.retries < 5) {
          await this.outbox.incrementRetries(outbox.id);
          retryable.push(outbox);
        } else {
          await this.outbox.markFailed(outbox.id);
        }
      }
    });
    for (const task of retryable) {
      try {
        await this.processTask(task);
      } catch (error) {
        this.logger.error(
          { err: error, taskId: task.id },
          'Failed to move outbox task to BullMQ',
        );
      }
    }
  }

  private async processTask(task: IOutboxBillingViewData) {
    await this.billingQueue.add(eventNames.billing_refund, task, {
      jobId: task.id,
      attempts: 5,
      backoff: {
        type: 'exponential',
        delay: 2000,
      },
    });
  }
}
