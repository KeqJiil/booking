import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { IPaymentService } from 'src/infrastructure/payments/interfaces/paymentService.interface';
import type {
  IBillingRepo,
  IPaymentCreationData,
} from './abstractions/billingRepository.interface';
import { UserService } from '../../user/user.service';
import { IdempotencyService } from '../../idempotency/idempotency.service';
import { BookingProviderAdapter } from '../infrastructure/adapters/booking.adapter';
import {
  OUTBOX_REPO,
  STRIPE_PAYMENT_CLIENT,
  UOW,
} from 'src/common/constants/providerConstants';
import { OutboxRepository } from '@/infrastructure/repo/outbox/repo/outbox.repository';
import { IBillingEventNames } from '../domain/events/billingEventTypes';
import { PaymentId } from '../domain/typedId/paymentId';
import { PaymentIntendId } from '../domain/typedId/paymentIntend.id';
import type { IUoW } from '@/infrastructure/Uow/UoW.interface';
import { randomUUID } from 'crypto';
import { PaymentChangeStatusPolicy } from '@modules/billing/domain/policies/PaymentChangeStatus.policy';
import { paymentStatuses } from '@modules/billing/domain/PaymentStatuses';
import { DomainEventOutboxMapper } from '@/infrastructure/repo/outbox/repo/outboxEvent.mapper';
import {
  PaymentCreated,
  PaymentFailed,
  PaymentSucceeded,
  RefundFailed,
  RefundRequested,
  RefundSucceeded,
} from '@modules/billing/domain/events/BillingEvents';
import { IBillingEventPayloads } from '@modules/billing/domain/events/BillingEventPayloads';
import { UnexpectedInfrastructureDataError } from '@/common/exceptions/infrastructure.exceptions';

@Injectable()
export class BillingService {
  constructor(
    @Inject(STRIPE_PAYMENT_CLIENT) private paymentService: IPaymentService,
    @Inject('BILLING_REPOSITORY') private billingRepo: IBillingRepo,
    @Inject(OUTBOX_REPO)
    private outbox: OutboxRepository<
      IBillingEventNames,
      IBillingEventPayloads,
      PaymentId
    >,
    private readonly userService: UserService,
    private readonly idempotency: IdempotencyService,
    private readonly bookingAdapter: BookingProviderAdapter,
    @Inject(UOW) private readonly uow: IUoW,
  ) {}

  async getPayments(userId: string) {
    return await this.billingRepo.getUserPayments(userId);
  }

  async getPaymentById(userId: string, id: string) {
    const payment = await this.billingRepo.getPaymentByIdView(id);
    if (!payment || payment?.userId !== userId) throw new NotFoundException();
    return payment;
  }

  async getUserId(userId: string) {
    const data = await this.paymentService.getUser(userId);
    if (!data) throw new NotFoundException();
    return data;
  }

  async createPaymentAccount(
    email: string,
    userId: string,
    idempotencyKey: string,
  ) {
    const paymentAccId = await this.paymentService.createUser(email, userId);
    await this.uow.run(async () => {
      const idempotencyId = await this.idempotency.createOrGet(
        idempotencyKey,
        userId,
      );
      if (idempotencyId?.isDuplicate) return idempotencyId.response;
      await this.userService.addPaymentAccount(userId, paymentAccId);
      await this.idempotency.complete(idempotencyKey, idempotencyId, 200);
    });
    return paymentAccId;
  }

  async createPayment(
    bookingId: string,
    userId: string,
    clientId: string,
    idempotencyKey: string,
  ) {
    const { amount } = await this.bookingAdapter.getData(bookingId);
    const paymentId = await this.uow.run(async () => {
      const idempotencyId = await this.idempotency.createOrGet(
        idempotencyKey,
        userId,
      );
      if (idempotencyId?.isDuplicate) return idempotencyId.response;
      const paymentData: IPaymentCreationData = {
        id: new PaymentId(randomUUID()),
        currency: 'usd',
        userId,
        bookingId,
        amount,
      };
      const paymentDb = await this.billingRepo.createPayment(paymentData);
      await this.idempotency.complete(idempotencyKey, paymentDb, 200);
      await this.outbox.createOutbox(
        DomainEventOutboxMapper.toOutboxData(
          new PaymentCreated(new PaymentId(paymentDb), {
            bookingId,
            userId,
            currency: 'usd',
            amount,
          }),
        ),
      );
      return paymentDb;
    });

    if (!paymentId) throw new ConflictException();

    return await this.paymentService.createSession({
      amount,
      customerId: clientId,
      bookingId,
      userId,
      paymentId,
      idempotencyKey,
    });
  }

  async failPayment(paymentId: string, reason: string | null) {
    await this.uow.run(async () => {
      const id = new PaymentId(paymentId);
      const payment = await this.billingRepo.getPaymentById(id);

      if (!payment) throw new NotFoundException();
      if (
        !PaymentChangeStatusPolicy.isAllowed(
          payment.status,
          paymentStatuses.FAILED,
        )
      )
        throw new BadRequestException();

      await this.billingRepo.paymentFail(id);
      await this.outbox.createOutbox(
        DomainEventOutboxMapper.toOutboxData(
          new PaymentFailed(id, {
            bookingId: payment.bookingId,
            userId: payment.userId,
            reason,
          }),
        ),
      );
    });
  }

  async successPayment(paymentId: string, providerPaymentId: string) {
    await this.uow.run(async () => {
      const id = new PaymentId(paymentId);
      const payment = await this.billingRepo.getPaymentById(id);

      if (!payment) throw new NotFoundException();
      if (
        !PaymentChangeStatusPolicy.isAllowed(
          payment.status,
          paymentStatuses.SUCCEEDED,
        )
      )
        throw new BadRequestException();

      await this.billingRepo.paymentSuccess(id, providerPaymentId);
      await this.outbox.createOutbox(
        DomainEventOutboxMapper.toOutboxData(
          new PaymentSucceeded(id, {
            bookingId: payment.bookingId,
            userId: payment.userId,
            amount: payment.amount,
            currency: payment.currency,
            providerPaymentId,
          }),
        ),
      );
    });
  }

  public async refundPayment(
    userId: string,
    paymentId: string,
    providerPaymentId: string,
    idempotencyKey: string,
  ) {
    await this.uow.run(async () => {
      const paymentTypedId = new PaymentId(paymentId);

      const data = await this.billingRepo.getPaymentById(paymentTypedId);

      if (!data) throw new NotFoundException();
      if (data.userId !== userId) throw new ForbiddenException();

      if (
        !PaymentChangeStatusPolicy.isAllowed(
          data.status,
          paymentStatuses.REFUNDED,
        )
      )
        throw new BadRequestException();

      const idempotencyId = await this.idempotency.createOrGet(
        idempotencyKey,
        userId,
      );
      if (idempotencyId.isDuplicate) return idempotencyId.response;

      const refundData = await this.billingRepo.paymentRefund(paymentTypedId);

      const paymentIntendId = new PaymentIntendId(providerPaymentId);

      await this.idempotency.complete(idempotencyKey, refundData, 200);
      await this.outbox.createOutbox(
        DomainEventOutboxMapper.toOutboxData(
          new RefundRequested(data.id, {
            paymentIntendId,
            idempotencyKey,
          }),
        ),
      );
    });
  }

  public async refundSuccess(paymentId: string, paymentIntId: string) {
    await this.uow.run(async () => {
      const id = new PaymentId(paymentId);
      const intentId = new PaymentIntendId(paymentIntId);
      const additionalData = await this.billingRepo.getPaymentById(id);
      if (!additionalData)
        throw new UnexpectedInfrastructureDataError(
          `Not found payment during refund payment:${id.toString()}, additional data: ${JSON.stringify(additionalData)}`,
        );
      await this.outbox.createOutbox(
        DomainEventOutboxMapper.toOutboxData(
          new RefundSucceeded(id, {
            paymentIntendId: intentId,
            bookingId: additionalData.bookingId,
            userId: additionalData.userId,
            amount: additionalData.amount,
          }),
        ),
      );
    });
  }

  public async refundFailure(paymentId: string, reason: string | null) {
    await this.uow.run(async () => {
      const id = new PaymentId(paymentId);
      const additionalData = await this.billingRepo.getPaymentById(id);
      if (!additionalData)
        throw new UnexpectedInfrastructureDataError(
          `Not found payment during refund payment:${id.toString()}, additional data: ${JSON.stringify(additionalData)}`,
        );
      await this.billingRepo.revertRefund(id);
      await this.outbox.createOutbox(
        DomainEventOutboxMapper.toOutboxData(
          new RefundFailed(id, {
            userId: additionalData.userId,
            bookingId: additionalData.bookingId,
            reason,
          }),
        ),
      );
    });
  }
}
