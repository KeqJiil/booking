import { DomainEvent } from '@/common/domainEvents/BasicDomain.event';
import { UserId } from '@modules/auth/domain/typedId/user.id';
import {
  IUserCreatedPayload,
  IUserDeletedPayload,
  IUserRestoredPayload,
} from '@modules/user/Events/UserEventPayloads';
import {
  IUserEventTypes,
  userEventTypes,
} from '@modules/user/Events/UserEventTypes';

export class UserCreatedEvent extends DomainEvent<
  IUserCreatedPayload,
  UserId,
  IUserEventTypes
> {
  constructor(aggregateId: UserId, payload: IUserCreatedPayload) {
    super(aggregateId, userEventTypes.USER_CREATED, payload);
  }
}

export class UserDeletedEvent extends DomainEvent<
  IUserDeletedPayload,
  UserId,
  IUserEventTypes
> {
  constructor(aggregateId: UserId, payload: IUserDeletedPayload) {
    super(aggregateId, userEventTypes.USER_DELETED, payload);
  }
}

export class UserRestoredEvent extends DomainEvent<
  IUserRestoredPayload,
  UserId,
  IUserEventTypes
> {
  constructor(aggregateId: UserId, payload: IUserRestoredPayload) {
    super(aggregateId, userEventTypes.USER_RESTORED, payload);
  }
}
