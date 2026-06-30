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
import { DomainEvent } from '@/common/domainEvents/BasicDomain.event';
import { BookingId } from '../typedId/BookingId';
import { IBookingEventNames } from '../events/BookingEventNames';
import { IBookingEventPayloads } from '../events/BookingEventPayloads';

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
  DomainEvent<IBookingEventPayloads, BookingId, IBookingEventNames>
> {
  constructor(
    private _bookingData: IBookingEntityData,
    private readonly _id: BookingId,
  ) {
    super();
    this._status = bookingStatuses.PENDING;
  }

  private _status: TBookingStatus;

  get status() {
    return this._status;
  }

  get data() {
    return { ...this._bookingData };
  }

  get id() {
    return this._id;
  }

  static create(id: BookingId, rawData: IBookingEntityCreateProps) {
    const dateData = new BookingDate(rawData.startDate, rawData.endDate);
    const totalPrice = dateData.days * rawData.priceAtMoment;
    const entity = new BookingEntity({ ...rawData, totalPrice, dateData }, id);
    entity.apply(
      new BookingCreated(id, {
        userId: rawData.userId,
        hostId: rawData.hostId,
      }),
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
      new BookingPaid(this._id, {
        hostId: this._bookingData.hostId,
        userId: this._bookingData.userId,
        paymentId,
        amount: this._bookingData.totalPrice,
      }),
    );
    this._status = bookingStatuses.PAID;
  }

  public reject(note: string | null) {
    if (this._status !== bookingStatuses.PENDING)
      throw new UnexpectedDataError(this._status, bookingStatuses.PENDING);
    this.apply(
      new BookingRejected(this._id, {
        userId: this._bookingData.userId,
        rejectedBy: this._bookingData.hostId,
        reason: note,
      }),
    );
    this._status = bookingStatuses.REJECTED;
  }

  public cancel(note: string | null) {
    if (this._status !== bookingStatuses.PENDING)
      throw new UnexpectedDataError(this._status, bookingStatuses.PENDING);
    this.apply(
      new BookingCanceled(this._id, {
        hostId: this._bookingData.hostId,
        canceledBy: this._bookingData.userId,
        reason: note,
      }),
    );
    this._status = bookingStatuses.CANCELLED;
  }

  public expire(expiredAt: Date) {
    if (this._status !== bookingStatuses.PENDING)
      throw new UnexpectedDataError(this._status, bookingStatuses.PENDING);
    this.apply(
      new BookingExpired(this._id, {
        expiredAt,
        userId: this._bookingData.userId,
      }),
    );
    this._status = bookingStatuses.EXPIRED;
  }

  public confirm() {
    if (this._status !== bookingStatuses.PENDING)
      throw new UnexpectedDataError(this._status, bookingStatuses.PENDING);
    this.apply(
      new BookingConfirmed(this._id, {
        hostId: this._bookingData.hostId,
        userId: this._bookingData.userId,
      }),
    );
    this._status = bookingStatuses.CONFIRMED;
  }

  public complete() {
    if (this._status !== bookingStatuses.CONFIRMED)
      throw new UnexpectedDataError(this._status, bookingStatuses.CONFIRMED);
    this.apply(
      new BookingCompleted(this._id, {
        userId: this._bookingData.userId,
        propertyId: this._bookingData.propertyId,
      }),
    );
    this._status = bookingStatuses.COMPLETED;
  }

  public isBooker(id: string) {
    return this._bookingData.userId === id;
  }

  public isOwner(id: string) {
    return this._bookingData.hostId === id;
  }
}
