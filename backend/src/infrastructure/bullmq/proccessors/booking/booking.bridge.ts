import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { Queue } from 'bullmq';
import { eventNames } from 'src/common/constants/eventnames';

// TODO(events): booking_created is no longer emitted in-process (booking writes BOOKING_CREATED
// to the outbox via PrismaBookingRepo). This delayed expiry job must be scheduled by the
// booking outbox consumer (routing poller) instead — right now nothing feeds this handler.
@Injectable()
export class BookingBullBridge {
  constructor(@InjectQueue('booking') private bookingQueue: Queue) {}

  @OnEvent(eventNames.booking_created)
  async bookingCreated(payload: { id: string }) {
    await this.bookingQueue.add(eventNames.booking_created, payload, {
      delay: 10 * 60 * 1000,
    });
  }
}
