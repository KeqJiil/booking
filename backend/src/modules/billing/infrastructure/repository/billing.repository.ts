import { Injectable } from '@nestjs/common';
import {
  IBillingRepo,
  IPaymentCreationData,
  IPaymentData,
  IPaymentDbData,
  IPaymentView,
} from '../../application/abstractions/billingRepository.interface';
import { PrismaService } from 'src/database/prisma.service';
import { PrismaTxContext } from '@/infrastructure/Uow/PrismaTxContext';
import { PaymentId } from '@modules/billing/domain/typedId/paymentId';

@Injectable()
export class BillingRepository implements IBillingRepo {
  constructor(
    private readonly prisma: PrismaService,
    private readonly ctx: PrismaTxContext,
  ) {}

  private get db() {
    return this.ctx.getActiveTransaction() ?? this.prisma;
  }

  async getUserPayments(userId: string): Promise<IPaymentView[]> {
    const data = await this.db.payment.findMany({ where: { userId } });
    return data.map((el) => this.getViewType(el));
  }

  async getPaymentByIdView(id: string): Promise<IPaymentView | null> {
    const data = await this.db.payment.findUnique({
      where: { id: id.toString() },
    });
    if (!data) return null;
    return this.getViewType(data);
  }

  async getPaymentById(id: PaymentId): Promise<IPaymentData | null> {
    const data = (await this.db
      .$queryRaw`SELECT * FROM "Payment" WHERE id = ${id} FOR UPDATE SKIP LOCKED`) satisfies IPaymentDbData;
    if (!data) return null;
    return this.getDataType(data);
  }

  async createPayment(paymentData: IPaymentCreationData): Promise<string> {
    const data = await this.db.payment.create({
      data: {
        id: paymentData.id.toString(),
        userId: paymentData.userId,
        amount: paymentData.amount,
        bookingId: paymentData.bookingId,
      },
    });
    return data.id;
  }

  async paymentSuccess(
    paymentId: PaymentId,
    providerPaymentId: string,
  ): Promise<IPaymentData> {
    const data = await this.db.payment.update({
      where: { id: paymentId.toString() },
      data: {
        providerPaymentId,
        status: 'SUCCEEDED',
      },
    });
    return this.getDataType(data);
  }

  async paymentFail(paymentId: PaymentId): Promise<IPaymentData> {
    const data = await this.db.payment.update({
      where: { id: paymentId.toString() },
      data: { status: 'FAILED' },
    });
    return this.getDataType(data);
  }

  async paymentRefund(paymentId: PaymentId): Promise<IPaymentData> {
    const data = await this.db.payment.update({
      where: { id: paymentId.toString() },
      data: { status: 'REFUNDED' },
    });
    return this.getDataType(data);
  }

  public async revertRefund(id: PaymentId): Promise<IPaymentData> {
    const data = await this.db.payment.update({
      where: { id: id.toString() },
      data: { status: 'SUCCEEDED' },
    });
    return this.getDataType(data);
  }

  private getDataType(data: IPaymentDbData): IPaymentData {
    return {
      id: new PaymentId(data.id),
      status: data.status,
      currency: data.currency,
      createdAt: data.createdAt,
      bookingId: data.bookingId,
      providerPaymentId: data.providerPaymentId!,
      userId: data.userId,
      amount: data.amount,
    };
  }

  private getViewType(data: IPaymentDbData): IPaymentView {
    return {
      userId: data.userId,
      bookingId: data.bookingId,
      amount: data.amount,
      currency: data.currency,
      id: data.id,
      createdAt: data.createdAt,
    };
  }
}
