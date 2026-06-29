import {
  badStatuses,
  bookingStatuses,
  TBookingStatus,
} from 'src/common/constants/bookingStatuses';
import {
  BookingCanceled,
  BookingCompleted,
  BookingConfirmed,
  BookingCreated,
  BookingExpired,
  BookingPaid,
  BookingRejected,
} from '../events/booking.events';
import { AggregateRoot } from '@nestjs/cqrs';
import { BookingDate } from '../value-objects/domainDate';
import {
  UnexpectedDataError,
  WrongInputDataError,
} from 'src/common/exceptions/entityDomain.exceptions';
import { DomainEvent } from '../../../../common/domainEvents/BasicDomain.event';
import { BookingId } from '../typedId/BookingId';
import { bookingEventNames } from '../events/BookingEventNames';
import { ITypedBookingPayloads } from '../events/BookingEventPayloads';

export interface IBookingDbData {
  priceAtMoment: number;
  days: number;
  propertyId: string;
  userId: string;
  startDate: Date;
  endDate: Date;
  status: TBookingStatus;
  id: BookingId;
  totalPrice: number;
  hostId: string;
}

export interface IBookingEntityCreateProps {
  priceAtMoment: number;
  propertyId: string;
  userId: string;
  startDate: Date;
  endDate: Date;
  hostId: string;
}

export interface IBookingEntity {
  priceAtMoment: number;
  hostId: string;
  propertyId: string;
  userId: string;
  dateData: BookingDate;
}

export interface IBookingEntityData extends IBookingEntity {
  totalPrice: number;
}

export type IBookingEntryData = Omit<
  IBookingEntityCreateProps,
  'priceAtMoment' | 'hostId'
>;

export class BookingEntity extends AggregateRoot<
  DomainEvent<ITypedBookingPayloads, BookingId>
> {
  private _status: TBookingStatus;
  constructor(
    private _bookingData: IBookingEntityData,
    private readonly _id: BookingId,
  ) {
    super();
    this._status = bookingStatuses.PENDING;
  }

  static create(id: BookingId, rawData: IBookingEntityCreateProps) {
    const dateData = new BookingDate(rawData.startDate, rawData.endDate);
    const totalPrice = dateData.days * rawData.priceAtMoment;
    const entity = new BookingEntity({ ...rawData, totalPrice, dateData }, id);
    entity.apply(
      new BookingCreated(
        id,
        { userId: rawData.userId, hostId: rawData.hostId },
        bookingEventNames.booking_created,
      ),
    );
    return entity;
  }

  static fromDB(rawData: IBookingDbData) {
    const { status, id, ...data } = rawData;
    if (badStatuses[status]) {
      throw new WrongInputDataError('Status is not active');
    }
    const dateData = new BookingDate(data.startDate, data.endDate);
    const entity = new BookingEntity({ ...data, dateData }, id);
    entity._status = status;
    return entity;
  }

  public pay(paymentId: string) {
    if (this._status !== bookingStatuses.CONFIRMED)
      throw new UnexpectedDataError(this._status, bookingStatuses.CONFIRMED);
    this.apply(
      new BookingPaid(
        this._id,
        {
          paymentId,
          amount: this._bookingData.totalPrice,
        },
        bookingEventNames.booking_paid,
      ),
    );
    this._status = bookingStatuses.PAID;
  }

  public reject(note?: string) {
    if (this._status !== bookingStatuses.PENDING)
      throw new UnexpectedDataError(this._status, bookingStatuses.PENDING);
    this.apply(
      new BookingRejected(
        this._id,
        {
          rejectedBy: this._bookingData.hostId,
          reason: note,
        },
        bookingEventNames.booking_rejected,
      ),
    );
    this._status = bookingStatuses.REJECTED;
  }

  public cancel(note?: string) {
    if (this._status !== bookingStatuses.PENDING)
      throw new UnexpectedDataError(this._status, bookingStatuses.PENDING);
    this.apply(
      new BookingCanceled(
        this._id,
        { canceledBy: this._bookingData.userId, reason: note },
        bookingEventNames.booking_canceled,
      ),
    );
    this._status = bookingStatuses.CANCELLED;
  }

  public expire(expiredAt: Date) {
    if (this._status !== bookingStatuses.PENDING)
      throw new UnexpectedDataError(this._status, bookingStatuses.PENDING);
    this.apply(
      new BookingExpired(
        this._id,
        { expiredAt },
        bookingEventNames.booking_expired,
      ),
    );
    this._status = bookingStatuses.EXPIRED;
  }

  public confirm() {
    if (this._status !== bookingStatuses.PENDING)
      throw new UnexpectedDataError(this._status, bookingStatuses.PENDING);
    this.apply(
      new BookingConfirmed(
        this._id,
        { hostId: this._bookingData.hostId, userId: this._bookingData.userId },
        bookingEventNames.booking_confirmed,
      ),
    );
    this._status = bookingStatuses.CONFIRMED;
  }

  public complete() {
    if (this._status !== bookingStatuses.CONFIRMED)
      throw new UnexpectedDataError(this._status, bookingStatuses.CONFIRMED);
    this.apply(
      new BookingCompleted(
        this._id,
        {
          userId: this._bookingData.userId,
          propertyId: this._bookingData.propertyId,
        },
        bookingEventNames.booking_completed,
      ),
    );
    this._status = bookingStatuses.COMPLETED;
  }

  public isBooker(id: string) {
    return this._bookingData.userId === id;
  }

  public isOwner(id: string) {
    return this._bookingData.hostId === id;
  }

  get status() {
    return this._status;
  }

  get data() {
    return { ...this._bookingData };
  }

  get id() {
    return this._id;
  }
}
