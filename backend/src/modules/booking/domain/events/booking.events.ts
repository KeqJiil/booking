import { DomainEvent } from 'src/common/domainEvents/BasicDomain.event';
import { BookingId } from '../typedId/BookingId';
import { bookingEventNames, IBookingEventNames } from './BookingEventNames';

export class BookingPaid extends DomainEvent<
  IBookingPaidPayload,
  BookingId,
  IBookingEventNames
> {
  constructor(aggregateId: BookingId, payload: IBookingPaidPayload) {
    super(aggregateId, bookingEventNames.booking_paid, payload);
  }
}

export class BookingCreated extends DomainEvent<
  IBookingCreatedPayload,
  BookingId,
  IBookingEventNames
> {
  constructor(aggregateId: BookingId, payload: IBookingCreatedPayload) {
    super(aggregateId, bookingEventNames.booking_created, payload);
  }
}

export class BookingRejected extends DomainEvent<
  IBookingRejectedPayload,
  BookingId,
  IBookingEventNames
> {
  constructor(aggregateId: BookingId, payload: IBookingRejectedPayload) {
    super(aggregateId, bookingEventNames.booking_rejected, payload);
  }
}

export class BookingCanceled extends DomainEvent<
  IBookingCanceledPayload,
  BookingId,
  IBookingEventNames
> {
  constructor(aggregateId: BookingId, payload: IBookingCanceledPayload) {
    super(aggregateId, bookingEventNames.booking_canceled, payload);
  }
}

export class BookingExpired extends DomainEvent<
  IBookingExpiredPayload,
  BookingId,
  IBookingEventNames
> {
  constructor(aggregateId: BookingId, payload: IBookingExpiredPayload) {
    super(aggregateId, bookingEventNames.booking_expired, payload);
  }
}

export class BookingCompleted extends DomainEvent<
  IBookingCompletedPayload,
  BookingId,
  IBookingEventNames
> {
  constructor(aggregateId: BookingId, payload: IBookingCompletedPayload) {
    super(aggregateId, bookingEventNames.booking_completed, payload);
  }
}

export class BookingConfirmed extends DomainEvent<
  IBookingConfirmedPayload,
  BookingId,
  IBookingEventNames
> {
  constructor(aggregateId: BookingId, payload: IBookingConfirmedPayload) {
    super(aggregateId, bookingEventNames.booking_confirmed, payload);
  }
}

export interface IBookingCreatedPayload {
  userId: string;
  hostId: string;
}

export interface IBookingPaidPayload {
  userId: string;
  hostId: string;
  paymentId: string;
  amount: number;
}

export interface IBookingCanceledPayload {
  hostId: string;
  canceledBy: string;
  reason: string | null;
}

export interface IBookingRejectedPayload {
  userId: string;
  rejectedBy: string;
  reason: string | null;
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
  userId: string;
  expiredAt: Date;
}
