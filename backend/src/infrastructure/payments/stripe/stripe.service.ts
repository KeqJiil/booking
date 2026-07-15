import { Inject, Injectable } from '@nestjs/common';
import { IPaymentService } from 'src/infrastructure/payments/interfaces/paymentService.interface';
import Stripe from 'stripe';
import {
  ICreateSessionPayment,
  IPaymentSessionResult,
} from '../interfaces/createSession.interface';
import { DEFAULT_CURRENCY } from 'src/common/constants/defaultCurrency';
import { ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';
import { InjectQueue } from '@nestjs/bullmq';
import {
  IJobWebhookData,
  IRefundFailure,
  IRefundSuccess,
} from '../interfaces/data.interfaces';
import { billingEventTypes } from '@modules/billing/domain/events/billingEventTypes';

@Injectable()
export class StripeService implements IPaymentService {
  constructor(
    @Inject('STRIPE_CLIENT') private readonly stripe: Stripe,
    @InjectQueue('payments') private queue: Queue,
    private readonly config: ConfigService,
  ) {}

  async getUser(userId: string): Promise<string | null> {
    const result = await this.stripe.customers.search({
      query: `metadata['userId']:'${userId}'`,
    });
    return result.data[0]?.id || null;
  }

  async createUser(email: string, userId: string) {
    const res = await this.stripe.customers.create(
      {
        email,
        metadata: {
          userId,
        },
      },
      { idempotencyKey: userId },
    );
    return res.id;
  }

  async createSession(
    data: ICreateSessionPayment,
  ): Promise<IPaymentSessionResult> {
    const res = await this.stripe.checkout.sessions.create(
      {
        mode: 'payment',
        customer: data.customerId,
        customer_update: { address: 'auto' },
        line_items: [
          {
            price_data: {
              currency: DEFAULT_CURRENCY,
              product_data: {
                name: data.bookingId,
              },
              unit_amount: data.amount,
            },
            quantity: 1,
          },
        ],
        metadata: {
          bookingId: data.bookingId,
          userId: data.userId,
          paymentId: data.paymentId,
        },
        success_url: this.config.getOrThrow('url_payment_success'),
        cancel_url: this.config.getOrThrow('url_payment_cancel'),
      },
      {
        idempotencyKey: data.idempotencyKey,
      },
    );
    return {
      sessionId: res.id,
      paymentUrl: res.url!,
    };
  }

  async verifyWebhook(rawBody: Buffer, signature: string) {
    const event = this.stripe.webhooks.constructEvent(
      rawBody,
      signature,
      this.config.getOrThrow('STRIPE_WH'),
    );

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        if (!session.metadata)
          throw new Error('Missing metadata on Stripe session');
        const metadata = session.metadata;
        const jobData: IJobWebhookData = {
          userId: metadata.userId,
          bookingId: metadata.bookingId,
          paymentId: metadata.paymentId,
          paymentIntentId: session.payment_intent as string,
          currency: session.currency ?? 'usd',
          amount: session.amount_total ?? 0,
          reason: null,
        };
        await this.queue.add(billingEventTypes.PAYMENT_SUCCESS, jobData);
        break;
      }

      case 'payment_intent.payment_failed': {
        const intent = event.data.object;
        const metadata = intent.metadata;
        const jobData: IJobWebhookData = {
          userId: metadata.userId,
          bookingId: metadata.bookingId,
          paymentId: metadata.paymentId,
          paymentIntentId: intent.id,
          currency: intent.currency,
          amount: intent.amount,
          reason: intent.last_payment_error?.message ?? null,
        };
        await this.queue.add(billingEventTypes.PAYMENT_FAILED, jobData);
        break;
      }

      case 'checkout.session.expired': {
        const session = event.data.object;
        if (!session.metadata)
          throw new Error('Missing metadata on Stripe session');
        const metadata = session.metadata;
        const jobData: IJobWebhookData = {
          userId: metadata.userId,
          bookingId: metadata.bookingId,
          paymentId: metadata.paymentId,
          paymentIntentId: (session.payment_intent as string) ?? null,
          currency: session.currency ?? 'usd',
          amount: session.amount_total ?? 0,
          reason: 'session_expired',
        };

        await this.queue.add(billingEventTypes.PAYMENT_FAILED, jobData);
        break;
      }
      case 'charge.refund.updated': {
        const refund = event.data.object;
        const paymentId = refund.metadata?.paymentId;
        if (!paymentId) break;

        if (refund.status === 'succeeded') {
          await this.queue.add(billingEventTypes.REFUND_SUCCESS, {
            paymentId,
            paymentIntentId: refund.payment_intent as string,
            amount: refund.amount,
          } as IRefundSuccess);
        } else if (refund.status === 'failed') {
          await this.queue.add(billingEventTypes.REFUND_FAILED, {
            paymentId,
            reason: refund.failure_reason ?? null,
          } as IRefundFailure);
        }
        break;
      }
    }
    return event;
  }

  async handleRefund(
    paymentIntendId: string,
    paymentId: string,
    idempotencyKey: string,
  ): Promise<void> {
    await this.stripe.refunds.create(
      {
        payment_intent: paymentIntendId,
        metadata: { paymentId },
      },
      { idempotencyKey },
    );
  }
}
