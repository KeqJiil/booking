import {
  IBookingCanceledPayload,
  IBookingCompletedPayload,
  IBookingConfirmedPayload,
  IBookingCreatedPayload,
  IBookingExpiredPayload,
  IBookingPaidPayload,
  IBookingRejectedPayload,
} from './booking.events';

export type ITypedBookingPayloads =
  | IBookingCreatedPayload
  | IBookingPaidPayload
  | IBookingCanceledPayload
  | IBookingRejectedPayload
  | IBookingConfirmedPayload
  | IBookingCompletedPayload
  | IBookingExpiredPayload;
