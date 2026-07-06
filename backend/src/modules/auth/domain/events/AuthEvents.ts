import { DomainEvent } from '@/common/domainEvents/BasicDomain.event';
import { AuthId } from '@modules/auth/domain/typedId/auth.id';
import { SessionId } from '@modules/auth/domain/typedId/session.id';
import {
  IAccountVerifiedPayload,
  IAuthUserRegisteredPayload,
  IPasswordChangedPayload,
  ISessionRevokedPayload,
} from '@modules/auth/domain/events/AuthEventPayloads';
import {
  authEventTypes,
  IAuthEventNames,
} from '@modules/auth/domain/events/authEventTypes';

export class AuthUserRegisteredEvent extends DomainEvent<
  IAuthUserRegisteredPayload,
  AuthId,
  IAuthEventNames
> {
  constructor(aggregateId: AuthId, payload: IAuthUserRegisteredPayload) {
    super(aggregateId, authEventTypes.AUTH_USER_REGISTERED, payload);
  }
}

export class PasswordChangedEvent extends DomainEvent<
  IPasswordChangedPayload,
  AuthId,
  IAuthEventNames
> {
  constructor(aggregateId: AuthId, payload: IPasswordChangedPayload) {
    super(aggregateId, authEventTypes.PASSWORD_CHANGED, payload);
  }
}

export class AccountVerifiedEvent extends DomainEvent<
  IAccountVerifiedPayload,
  AuthId,
  IAuthEventNames
> {
  constructor(aggregateId: AuthId, payload: IAccountVerifiedPayload) {
    super(aggregateId, authEventTypes.ACCOUNT_VERIFIED, payload);
  }
}

export class SessionRevokedEvent extends DomainEvent<
  ISessionRevokedPayload,
  SessionId,
  IAuthEventNames
> {
  constructor(aggregateId: SessionId, payload: ISessionRevokedPayload) {
    super(aggregateId, authEventTypes.SESSION_REVOKED, payload);
  }
}
