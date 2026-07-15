import { Module } from '@nestjs/common';
import { BookingController } from './booking.controller';
import { PrismaBookingRepo } from './infrastructure/repo/PrismaBooking.repository';
import { PrismaBookingQueryRepo } from './infrastructure/repo/PrismaBookingQuery.repository';
import { GetMyBookingsQueryHandler } from './application/queries/getMyBookings.query';
import { GetBookingByIdHandler } from './application/queries/getBookingById.query';
import { GetBookingsByPropertyHandler } from './application/queries/getBookingsByProperty.query';
import { CreateBookingHandler } from './application/commands/create-booking.handler';
import { ExpireBookingHandler } from './application/commands/expire-status.handler';
import { PrismaModule } from 'src/database/prisma.module';
import { BookingWorker } from './infrastructure/bullmq/expired.worker';
import { PropertyProviderAdapter } from './infrastructure/adapters/propertyProvider.adapter';
import { CancelBookingHandler } from './application/commands/cancel-status.handler';
import { CompleteBookingStatusHandler } from './application/commands/complete-status.handler';
import { ConfirmBookingStatusHandler } from './application/commands/confirm-status.handler';
import { PayBookingStatusHandler } from './application/commands/pay-status.handler';
import { RejectBookingStatusHandler } from './application/commands/reject-status.handler';
import { UOW } from '@/common/constants/providerConstants';
import { UoW } from '@/infrastructure/Uow/UoW';

@Module({
  imports: [PrismaModule],
  controllers: [BookingController],
  providers: [
    { provide: 'BookingRepo', useClass: PrismaBookingRepo },
    { provide: 'BookingRepoQuery', useClass: PrismaBookingQueryRepo },
    GetMyBookingsQueryHandler,
    GetBookingByIdHandler,
    GetBookingsByPropertyHandler,
    CreateBookingHandler,
    BookingWorker,
    CancelBookingHandler,
    CompleteBookingStatusHandler,
    ConfirmBookingStatusHandler,
    ExpireBookingHandler,
    PayBookingStatusHandler,
    RejectBookingStatusHandler,
    { provide: 'PropertyAdapter', useClass: PropertyProviderAdapter },
    { provide: UOW, useClass: UoW },
    // TODO(events): FIXME — PrismaBookingRepo injects OUTBOX_REPO but this module does not
    // provide it: add { provide: OUTBOX_REPO, useClass: BookingOutboxRepository }.
    // Also nothing drains the booking outbox yet (billing has its own cron) — the routing
    // module poller must pick up BOOKING_* events and route them to queues/Kafka.
  ],
})
export class BookingModule {}
