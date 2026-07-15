import { IBookingEventNames } from '@modules/booking/domain/events/BookingEventNames';
import { IBillingEventNames } from '@modules/billing/domain/events/billingEventTypes';
import { IBillingEventPayloads } from '@modules/billing/domain/events/BillingEventPayloads';
import { IBookingEventPayloads } from '@modules/booking/domain/events/BookingEventPayloads';
import { IUserEventPayload } from '@modules/user/Events/UserEventPayloads';
import { IUserEventTypes } from '@modules/user/Events/UserEventTypes';
import { IReviewEventNames } from '@modules/review/domain/events/reviewEventTypes';
import { IReviewEventPayloads } from '@modules/review/domain/events/ReviewEventPayloads';
import { IPropertyEventNames } from '@modules/property/domain/events/propertyEventTypes';
import { IPropertyEventPayloads } from '@modules/property/domain/events/PropertyEventPayloads';
import { IPropertyTypeEventNames } from '@modules/propertyType/domain/events/propertyTypeEventTypes';
import { IPropertyTypeEventPayloads } from '@modules/propertyType/domain/events/PropertyTypeEventPayloads';
import { IAuthEventNames } from '@modules/auth/domain/events/authEventTypes';
import { IAuthEventPayloads } from '@modules/auth/domain/events/AuthEventPayloads';

export type ISharedEventNames =
  | IBookingEventNames
  | IBillingEventNames
  | IUserEventTypes
  | IReviewEventNames
  | IPropertyEventNames
  | IPropertyTypeEventNames
  | IAuthEventNames;

export type ISharedEventPayloads =
  | IBillingEventPayloads
  | IBookingEventPayloads
  | IUserEventPayload
  | IReviewEventPayloads
  | IPropertyEventPayloads
  | IPropertyTypeEventPayloads
  | IAuthEventPayloads;
