import { Injectable } from '@nestjs/common';
import { OutboxRepository } from '@/infrastructure/repo/outbox/repo/outbox.repository';
import { IOutboxDb } from '@/infrastructure/repo/outbox/interfaces/outboxDb.interface';
import {
  billingEventTypes,
  IBillingEventNames,
} from '../../domain/events/billingEventTypes';
import { PaymentId } from '../../domain/typedId/paymentId';
import { InputJsonValue } from '@prisma/client/runtime/client';
import { PrismaService } from '@/database/prisma.service';
import { PrismaTxContext } from '@/infrastructure/Uow/PrismaTxContext';
import { IOutboxBillingViewData } from '@modules/billing/application/abstractions/BillingOutboxData';
import { IBillingEventPayloads } from '@modules/billing/domain/events/BillingEventPayloads';
import { CorrelationContext } from '@/common/context/CollerationContext';

@Injectable()
export class BillingOutboxRepository extends OutboxRepository<
  IBillingEventNames,
  IBillingEventPayloads,
  PaymentId
> {
  constructor(
    prisma: PrismaService,
    ctx: PrismaTxContext,
    correlation: CorrelationContext,
  ) {
    super(prisma, Object.values(billingEventTypes), ctx, correlation);
  }

  protected serializePayload(raw: object): InputJsonValue {
    return JSON.stringify(raw);
  }

  protected fromDb(
    raw: IOutboxDb<string, string, string>,
  ): IOutboxBillingViewData {
    return {
      ...raw,
      payload: JSON.parse(raw.payload) as IBillingEventPayloads,
      type: raw.type as IBillingEventNames,
      itemId: new PaymentId(raw.itemId),
      correlationId: raw.correlationId ?? undefined,
    } as IOutboxBillingViewData;
  }
}
