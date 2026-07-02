import { Injectable } from '@nestjs/common';
import { OutboxRepository } from '@/infrastructure/repo/outbox/repo/outbox.repository';
import { IUserEventTypes } from '@modules/user/Events/UserEventTypes';
import { UserId } from '@modules/auth/domain/typedId/user.id';
import { IUserEventPayload } from '@modules/user/Events/UserEventPayloads';
import { IOutboxDb } from '@/infrastructure/repo/outbox/interfaces/outboxDb.interface';
import { IOutboxDataView } from '@/infrastructure/repo/outbox/interfaces/outbox.interface';
import { InputJsonValue } from '@prisma/client/runtime/client';

@Injectable()
export class UserOutboxRepository extends OutboxRepository<
  IUserEventTypes,
  IUserEventPayload,
  UserId
> {
  protected serializePayload(raw: IUserEventPayload): InputJsonValue {
    return JSON.stringify(raw);
  }

  protected fromDb(raw: IOutboxDb<string, string, string>): IUserDataOutbox {
    return {
      ...raw,
      payload: JSON.parse(raw.payload),
      type: raw.type as IUserEventTypes,
      correlationId: raw.correlationId ?? undefined,
      itemId: new UserId(raw.itemId),
    } as IUserDataOutbox;
  }
}

export type IUserDataOutbox = IOutboxDataView<
  IUserEventTypes,
  IUserEventPayload,
  UserId
>;
