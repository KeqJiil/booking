import {
  ISharedEventNames,
  ISharedEventPayloads,
} from '@/common/domainEvents/SharadEventNames';
import { TypedId } from '@/common/typedId/typedID.generic';
import { DomainEvent } from '@/common/domainEvents/BasicDomain.event';
import { IOutboxData } from '@/infrastructure/repo/outbox/interfaces/outbox.interface';

export class DomainEventOutboxMapper {
  public static toOutboxBatch<
    T extends ISharedEventNames,
    TPayload extends ISharedEventPayloads,
    TID extends TypedId<symbol>,
  >(events: DomainEvent<TPayload, TID, T>[]): IOutboxData<T, TPayload, TID>[] {
    return events.map((e) => this.toOutboxData(e));
  }

  public static toOutboxData<
    T extends ISharedEventNames,
    TPayload extends ISharedEventPayloads,
    TID extends TypedId<symbol>,
  >(event: DomainEvent<TPayload, TID, T>): IOutboxData<T, TPayload, TID> {
    return {
      type: event.type,
      itemId: event.aggregateId,
      payload: event.payload,
    };
  }
}
