export const bookingEventNames = {
  booking_created: 'booking_created',
  booking_paid: 'booking_paid',
  booking_canceled: 'booking_canceled',
  booking_rejected: 'booking_rejected',
  booking_confirmed: 'booking_confirmed',
  booking_completed: 'booking_completed',
  booking_expired: 'booking_expired',
} as const;

export type IBookingEventNames =
  (typeof bookingEventNames)[keyof typeof bookingEventNames];
