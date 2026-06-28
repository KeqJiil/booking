import { Injectable } from '@nestjs/common';
import { OutboxRepository } from '../../../../infrastructure/repo/outbox/repo/outbox.repository';
import { IOutboxDb } from '../../../../infrastructure/repo/outbox/interfaces/outboxDb.interface';
import {
  BillingOutboxTypes,
  IBillingOutboxTypes,
  IOutboxBillingPayload,
  IOutboxBillingViewData,
} from './billingOutbox.types';
import { PaymentId } from '../../domain/typedId/paymentId';
import { InputJsonValue } from '@prisma/client/runtime/client';
import { PrismaService } from '../../../../database/prisma.service';

@Injectable()
export class BillingOutboxRepository extends OutboxRepository<
  IBillingOutboxTypes,
  IOutboxBillingPayload,
  PaymentId
> {
  constructor(prisma: PrismaService) {
    super(prisma, Object.values(BillingOutboxTypes));
  }

  protected serializePayload(raw: object): InputJsonValue {
    return JSON.stringify(raw);
  }

  protected fromDb(
    raw: IOutboxDb<string, string, string>,
  ): IOutboxBillingViewData {
    return {
      ...raw,
      payload: JSON.parse(raw.payload) as IOutboxBillingPayload,
      type: raw.type as IBillingOutboxTypes,
      itemId: new PaymentId(raw.itemId),
    } as IOutboxBillingViewData;
  }
}
