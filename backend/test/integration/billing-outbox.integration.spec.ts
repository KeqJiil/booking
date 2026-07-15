import { Test } from '@nestjs/testing';
import { createMock } from '@golevelup/ts-jest';
import { PrismaService } from 'src/database/prisma.service';
import { BillingService } from 'src/modules/billing/application/billing.service';
import { BillingRepository } from 'src/modules/billing/infrastructure/repository/billing.repository';
import { BillingOutboxRepository } from 'src/modules/billing/infrastructure/repository/billingOutbox.repository';
import { TransactionRepo } from 'src/infrastructure/repo/transactions/repo/Transaction.repository';
import { UserService } from 'src/modules/user/user.service';
import { IdempotencyService } from 'src/modules/idempotency/idempotency.service';
import { BookingProviderAdapter } from 'src/modules/billing/infrastructure/adapters/booking.adapter';
import {
  OUTBOX_REPO,
  PRISMA_TRANSACTION_CLIENT,
  STRIPE_PAYMENT_CLIENT,
} from 'src/common/constants/providerConstants';
import type { IPaymentService } from 'src/infrastructure/payments/interfaces/paymentService.interface';
import { use } from 'passport';

describe('[INTEGRATION] Billing refundPayment — atomicity of transaction', () => {
  let prisma: PrismaService;
  let billingService: BillingService;
  let idempotency: jest.Mocked<IdempotencyService>;

  let userId: string;
  let hostId: string;
  let propertyId: string;
  let bookingId: string;
  let paymentId: string;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      providers: [
        { provide: PrismaService, use },
        BillingService,
        { provide: 'BILLING_REPOSITORY', useClass: BillingRepository },
        { provide: OUTBOX_REPO, useClass: BillingOutboxRepository },
        { provide: PRISMA_TRANSACTION_CLIENT, useClass: TransactionRepo },
        {
          provide: STRIPE_PAYMENT_CLIENT,
          useValue: createMock<IPaymentService>(),
        },
        { provide: UserService, useValue: createMock<UserService>() },
        {
          provide: IdempotencyService,
          useValue: createMock<IdempotencyService>(),
        },
        {
          provide: BookingProviderAdapter,
          useValue: createMock<BookingProviderAdapter>(),
        },
      ],
    }).compile();

    prisma = module.get(PrismaService);
    billingService = module.get(BillingService);
    idempotency = module.get(IdempotencyService);
  });

  beforeEach(async () => {
    // cleanup leftover data from previously failed runs (hardcoded ids)
    await prisma.outbox.deleteMany();
    await prisma.payment.deleteMany({
      where: { userId: { in: ['123', '1234'] } },
    });
    await prisma.booking.deleteMany({ where: { userId: '1234' } });
    await prisma.property.deleteMany({ where: { hostId: '123' } });
    await prisma.user.deleteMany({ where: { id: { in: ['123', '1234'] } } });

    const host = await prisma.user.create({
      data: { id: '123', name: 'Test Host', role: 'HOST' },
    });
    const user = await prisma.user.create({
      data: { id: '1234', name: 'Test User', role: 'USER' },
    });

    const property = await prisma.property.create({
      data: {
        name: 'Test Property',
        description: 'Test',
        price: 100,
        country: 'US',
        city: 'NY',
        address: '123 Test St',
        maxGuests: 2,
        hostId: host.id,
      },
    });

    const booking = await prisma.booking.create({
      data: {
        amountDue: 500,
        days: 5,
        priceAtMoment: 100,
        status: 'CONFIRMED',
        userId: user.id,
        propertyId: property.id,
        startDate: new Date('2026-07-01'),
        endDate: new Date('2026-07-06'),
      },
    });

    const payment = await prisma.payment.create({
      data: {
        userId: user.id,
        bookingId: booking.id,
        amount: 500,
        status: 'SUCCEEDED',
      },
    });

    userId = user.id;
    hostId = host.id;
    propertyId = property.id;
    bookingId = booking.id;
    paymentId = payment.id;
  });

  afterEach(async () => {
    await prisma.outbox.deleteMany();
    await prisma.payment.deleteMany({ where: { id: paymentId } });
    await prisma.booking.deleteMany({ where: { id: bookingId } });
    await prisma.property.deleteMany({ where: { id: propertyId } });
    await prisma.user.deleteMany({ where: { id: { in: [userId, hostId] } } });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('happy path: payment.status → REFUNDED and Outbox record are created together', async () => {
    idempotency.createOrGet.mockResolvedValue({
      id: 'idem-1',
      isDuplicate: false,
    } as any);
    idempotency.complete.mockResolvedValue(undefined);

    await billingService.refundPayment(
      userId,
      paymentId,
      'pi_stripe_123',
      'idem-key',
    );

    const updatedPayment = await prisma.payment.findUnique({
      where: { id: paymentId },
    });
    const outbox = await prisma.outbox.findFirst({
      where: { itemId: paymentId },
    });

    expect(updatedPayment?.status).toBe('REFUNDED');
    expect(outbox).not.toBeNull();
    expect(outbox?.type).toBe('REFUND_REQUEST');
  });

  it('atomicity: if tx rollback — neither payment, nor outbox will not be saved', async () => {
    idempotency.createOrGet.mockResolvedValue({
      id: 'idem-1',
      isDuplicate: false,
    });
    idempotency.complete.mockRejectedValue(new Error('unexpected DB failure'));

    await expect(
      billingService.refundPayment(
        userId,
        paymentId,
        'pi_stripe_123',
        'idem-key',
      ),
    ).rejects.toThrow('unexpected DB failure');

    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
    });
    const outboxCount = await prisma.outbox.count();

    expect(payment?.status).toBe('SUCCEEDED');
    expect(outboxCount).toBe(0);
  });
});
