import { TypedId } from '../typedId/typedID.generic';
import { randomUUID } from 'crypto';
import { ISharedEventNames } from './SharadEventNames';

export abstract class DomainEvent<
  T,
  ID extends TypedId<symbol>,
  TType extends ISharedEventNames = ISharedEventNames,
> {
  public readonly eventId: string;
  public readonly occurredAt: Date;
  protected constructor(
    public readonly aggregateId: ID,
    public readonly type: TType,
    public readonly payload: T,
  ) {
    this.eventId = randomUUID();
    this.occurredAt = new Date();
  }
}
