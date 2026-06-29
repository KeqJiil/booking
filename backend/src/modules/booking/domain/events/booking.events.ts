import { DomainEvent } from 'src/common/domainEvents/BasicDomain.event';
import { BookingId } from '../typedId/BookingId';
import { IBookingEventNames } from './BookingEventNames';

export class BookingPaid extends DomainEvent<IBookingPaidPayload, BookingId> {
  constructor(
    aggregateId: BookingId,
    payload: IBookingPaidPayload,
    type: IBookingEventNames,
  ) {
    super(aggregateId, type, payload);
  }
}

export class BookingCreated extends DomainEvent<
  IBookingCreatedPayload,
  BookingId
> {
  constructor(
    aggregateId: BookingId,
    payload: IBookingCreatedPayload,
    type: IBookingEventNames,
  ) {
    super(aggregateId, type, payload);
  }
}

export class BookingRejected extends DomainEvent<
  IBookingRejectedPayload,
  BookingId
> {
  constructor(
    aggregateId: BookingId,
    payload: IBookingRejectedPayload,
    type: IBookingEventNames,
  ) {
    super(aggregateId, type, payload);
  }
}

export class BookingCanceled extends DomainEvent<
  IBookingCanceledPayload,
  BookingId
> {
  constructor(
    aggregateId: BookingId,
    payload: IBookingCanceledPayload,
    type: IBookingEventNames,
  ) {
    super(aggregateId, type, payload);
  }
}

export class BookingExpired extends DomainEvent<
  IBookingExpiredPayload,
  BookingId
> {
  constructor(
    aggregateId: BookingId,
    payload: IBookingExpiredPayload,
    type: IBookingEventNames,
  ) {
    super(aggregateId, type, payload);
  }
}

export class BookingCompleted extends DomainEvent<
  IBookingCompletedPayload,
  BookingId
> {
  constructor(
    aggregateId: BookingId,
    payload: IBookingCompletedPayload,
    type: IBookingEventNames,
  ) {
    super(aggregateId, type, payload);
  }
}

export class BookingConfirmed extends DomainEvent<
  IBookingConfirmedPayload,
  BookingId
> {
  constructor(
    aggregateId: BookingId,
    payload: IBookingConfirmedPayload,
    type: IBookingEventNames,
  ) {
    super(aggregateId, type, payload);
  }
}

export interface IBookingCreatedPayload {
  userId: string;
  hostId: string;
}

export interface IBookingPaidPayload {
  paymentId: string;
  amount: number;
}

export interface IBookingCanceledPayload {
  canceledBy: string;
  reason?: string;
}

export interface IBookingRejectedPayload {
  rejectedBy: string;
  reason?: string;
}

export interface IBookingConfirmedPayload {
  hostId: string;
  userId: string;
}

export interface IBookingCompletedPayload {
  userId: string;
  propertyId: string;
}

export interface IBookingExpiredPayload {
  expiredAt: Date;
}
