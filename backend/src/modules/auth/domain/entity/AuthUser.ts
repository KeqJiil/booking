import { AggregateRoot } from '@nestjs/cqrs';
import { UserId } from '../typedId/user.id';
import { Email } from '../VO/emailVo';
import { UserCreatedEvent } from '../events/authUser.events';
import { AuthId } from '../typedId/auth.id';
import { NotAllowedError } from 'src/common/exceptions/entityDomain.exceptions';

// TODO(events): migrate to the typed event pattern like BookingEntity:
//  - extend AggregateRoot<DomainEvent<IAuthEventPayloads, AuthId, IAuthEventNames>>
//  - apply() the new events from domain/events/AuthEvents.ts in create()/verify()/changePassword()
//  - repo.save() should drain getUncommittedEvents() into the outbox (see PrismaBookingRepo.uploadEvents)
//  - then delete the legacy events in domain/events/authUser.events.ts
export class AuthUser extends AggregateRoot {
  private constructor(
    private readonly _id: AuthId,
    private readonly _userId: UserId,
    private _email: Email,
    private hashedPassword: string,
    private isVerified: boolean,
  ) {
    super();
  }

  static create(id: AuthId, userId: UserId, email: Email, hashed: string) {
    const user = new AuthUser(id, userId, email, hashed, false);
    user.apply(new UserCreatedEvent(id, userId, email));
    return user;
  }

  static fromPersist(
    id: AuthId,
    userId: UserId,
    email: Email,
    hashed: string,
    isEmailVerified: boolean,
  ) {
    return new AuthUser(id, userId, email, hashed, isEmailVerified);
  }

  changePassword(newPassword: string) {
    this.hashedPassword = newPassword;
  }

  verify() {
    if (this.isVerified) throw new NotAllowedError('You are already verified');
    this.isVerified = true;
  }

  toPersist() {
    return {
      id: this._id.toString(),
      userId: this._userId.toString(),
      email: this._email.toString(),
      password: this.hashedPassword,
      isVerified: this.isVerified,
    };
  }

  isActivated() {
    return this.isVerified;
  }

  get password() {
    return this.hashedPassword;
  }

  get id() {
    return this._id;
  }

  get email() {
    return this._email;
  }

  get userId() {
    return this._userId;
  }
}
