import { IBookingEventNames } from '@modules/booking/domain/events/BookingEventNames';
import { IBillingEventNames } from '@modules/billing/domain/events/billingEventTypes';
import { IBillingEventPayloads } from '@modules/billing/domain/events/BillingEventPayloads';
import { IBookingEventPayloads } from '@modules/booking/domain/events/BookingEventPayloads';

export type ISharedEventNames = IBookingEventNames | IBillingEventNames;

export type ISharedEventPayloads =
  | IBillingEventPayloads
  | IBookingEventPayloads;
