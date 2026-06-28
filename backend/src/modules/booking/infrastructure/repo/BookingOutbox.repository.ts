import { OutboxRepository } from '../../../../infrastructure/repo/outbox/repo/outbox.repository';
import {
  bookingEventNames,
  IBookingEventNames,
} from '../../application/abstractions/BookingEventNames';
import { BookingId } from '../../domain/typedId/BookingId';
import { BookingEntity } from '../../domain/entities/booking.entity';
import { IOutboxDb } from '../../../../infrastructure/repo/outbox/interfaces/outboxDb.interface';
import { IOutboxDataView } from '../../../../infrastructure/repo/outbox/interfaces/outbox.interface';
import { PrismaService } from '../../../../database/prisma.service';
import { InputJsonValue } from '@prisma/client/runtime/client';
import { Injectable } from '@nestjs/common';

@Injectable()
export class BookingOutboxRepository extends OutboxRepository<
  IBookingEventNames,
  BookingEntity,
  BookingId
> {
  constructor(prisma: PrismaService) {
    super(prisma, Object.values(bookingEventNames));
  }

  protected fromDb(
    raw: IOutboxDb<string, string, string>,
  ): IOutboxDataView<IBookingEventNames, BookingEntity, BookingId> {
    return {
      ...raw,
      payload: JSON.parse(raw.payload) as BookingEntity,
      type: raw.type,
      itemId: new BookingId(raw.itemId),
    } as IOutboxDataView<IBookingEventNames, BookingEntity, BookingId>;
  }

  protected serializePayload(raw: BookingEntity): InputJsonValue {
    return JSON.stringify(raw);
  }
}
