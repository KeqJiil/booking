import {
  IOutboxData,
  IOutboxDataView,
  IOutboxRepository,
  IOutboxStatuses,
} from '../interfaces/outbox.interface';
import { IOutboxDb } from '../interfaces/outboxDb.interface';
import { PrismaService } from 'src/database/prisma.service';
import { TypedId } from '@/common/typedId/typedID.generic';
import { Prisma } from '@prisma/client';
import { PrismaTxContext } from '../../../Uow/PrismaTxContext';
import { CorrelationContext } from '@/common/context/CollerationContext';

export abstract class OutboxRepository<
  T extends string,
  TPayload extends object,
  TID extends TypedId<any>,
> implements IOutboxRepository<T, TPayload, TID> {
  protected constructor(
    private readonly prisma: PrismaService,
    private readonly type: T[],
    private als: PrismaTxContext,
    private readonly correlation: CorrelationContext,
  ) {}

  private get db() {
    return this.als.getActiveTransaction() ?? this.prisma;
  }

  async createOutbox(data: IOutboxData<T, TPayload, TID>): Promise<void> {
    await this.db.outbox.create({
      data: {
        type: data.type,
        itemId: data.itemId.toString(),
        payload: this.serializePayload(data.payload),
        correlationId: this.correlation.get(),
      },
    });
  }

  async createBatch(data: IOutboxData<T, TPayload, TID>[]): Promise<void> {
    const correlationId = this.correlation.get();
    const serialized = data.map((el) => ({
      type: el.type,
      itemId: el.itemId.toString(),
      payload: this.serializePayload(el.payload),
      correlationId,
    }));

    await this.db.outbox.createMany({
      data: serialized,
    });
  }

  async getOutbox(
    status?: IOutboxStatuses,
  ): Promise<IOutboxDataView<T, TPayload, TID>[]> {
    const data = (await this.db
      .$queryRaw`UPDATE "Outbox" SET processing_at = NOW(), status = 'PROCESSING' WHERE id IN (
        SELECT id
        FROM "Outbox"
        WHERE status = ${status} AND type = ANY(${this.type})
        LIMIT 50
      ) RETURNING *`) satisfies IOutboxDb<T, TPayload, TID>[];

    return data.map((el) => this.fromDb(el));
  }

  async getExpiredProcessing(): Promise<IOutboxDataView<T, TPayload, TID>[]> {
    const data = (await this.db.$queryRaw`
      UPDATE "Outbox" 
      SET processing_at = NOW()
      WHERE id IN (
        SELECT id
        FROM "Outbox"
        WHERE status = 'PROCESSING' AND processing_at <= NOW() - INTERVAL '5 minutes' AND type = ANY(${this.type})
        LIMIT 50
        ) RETURNING *`) satisfies IOutboxDb<T, TPayload, TID>[];

    return data.map((el) => this.fromDb(el));
  }

  async markSucceeded(id: string): Promise<IOutboxDataView<T, TPayload, TID>> {
    const outbox = await this.db.outbox.update({
      where: { id },
      data: { status: 'SUCCEEDED' },
    });

    return this.fromDb(outbox);
  }

  async markFailed(id: string): Promise<IOutboxDataView<T, TPayload, TID>> {
    const outbox = await this.db.outbox.update({
      where: { id },
      data: { status: 'FAILED' },
    });

    return this.fromDb(outbox);
  }

  async incrementRetries(
    id: string,
  ): Promise<IOutboxDataView<T, TPayload, TID>> {
    const outbox = await this.db.outbox.update({
      where: { id },
      data: {
        retries: {
          increment: 1,
        },
      },
    });

    return this.fromDb(outbox);
  }

  protected abstract serializePayload(raw: TPayload): Prisma.InputJsonValue;

  protected abstract fromDb(
    raw: IOutboxDb<any, any, any>,
  ): IOutboxDataView<T, TPayload, TID>;
}
