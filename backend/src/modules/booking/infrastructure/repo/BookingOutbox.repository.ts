import {
  bookingEventNames,
  IBookingEventNames,
} from '../../domain/events/BookingEventNames';
import { BookingId } from '../../domain/typedId/BookingId';
import { PrismaService } from '@/database/prisma.service';
import { InputJsonValue } from '@prisma/client/runtime/client';
import { Injectable } from '@nestjs/common';
import { IBookingEventPayloads } from '../../domain/events/BookingEventPayloads';
import { PrismaTxContext } from '@/infrastructure/Uow/PrismaTxContext';
import { IOutboxDb } from '@/infrastructure/repo/outbox/interfaces/outboxDb.interface';
import { IOutboxDataView } from '@/infrastructure/repo/outbox/interfaces/outbox.interface';
import { OutboxRepository } from '@/infrastructure/repo/outbox/repo/outbox.repository';

@Injectable()
export class BookingOutboxRepository extends OutboxRepository<
  IBookingEventNames,
  IBookingEventPayloads,
  BookingId
> {
  constructor(prisma: PrismaService, ctx: PrismaTxContext) {
    super(prisma, Object.values(bookingEventNames), ctx);
  }

  protected fromDb(raw: IOutboxDb<string, string, string>): IBookingDataOutbox {
    return {
      ...raw,
      payload: JSON.parse(raw.payload) as IBookingEventPayloads,
      type: raw.type,
      itemId: new BookingId(raw.itemId),
    } as IBookingDataOutbox;
  }

  protected serializePayload(raw: IBookingEventPayloads): InputJsonValue {
    return JSON.stringify(raw);
  }
}

export type IBookingDataOutbox = IOutboxDataView<
  IBookingEventNames,
  IBookingEventPayloads,
  BookingId
>;
