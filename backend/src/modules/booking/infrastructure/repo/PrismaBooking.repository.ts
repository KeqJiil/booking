import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/database/prisma.service';
import { IBookingRepo } from '../../domain/repo-interfaces/IBookingRepo.interface';
import { BookingEntity } from '../../domain/entities/booking.entity';
import { BookingMapper } from '../../application/mappers/booking.mapper';
import { Decimal } from '@prisma/client/runtime/index-browser';
import { TBookingStatus } from 'src/common/constants/bookingStatuses';
import { PrismaTxContext } from '@/infrastructure/Uow/PrismaTxContext';
import { BookingId } from '../../domain/typedId/BookingId';
import { DomainEventOutboxMapper } from '@/infrastructure/repo/outbox/repo/outboxEvent.mapper';
import { OutboxRepository } from '@/infrastructure/repo/outbox/repo/outbox.repository';
import { IBookingEventNames } from '@modules/booking/domain/events/BookingEventNames';
import { IBookingEventPayloads } from '@modules/booking/domain/events/BookingEventPayloads';
import { OUTBOX_REPO } from '@/common/constants/providerConstants';

type IDataReturnType = {
  id: string;
  amountDue: Decimal;
  days: number;
  priceAtMoment: Decimal;
  status: TBookingStatus;
  startDate: Date;
  endDate: Date;
  userId: string;
  propertyId: string;
  hostId: string;
} | null;

@Injectable()
export class PrismaBookingRepo implements IBookingRepo {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(OUTBOX_REPO)
    private readonly outbox: OutboxRepository<
      IBookingEventNames,
      IBookingEventPayloads,
      BookingId
    >,
    private readonly ctx: PrismaTxContext,
  ) {}

  private get db() {
    return this.ctx.getActiveTransaction() ?? this.prisma;
  }

  async getIdsToComplete(): Promise<{ id: string }[]> {
    return this.db
      .$queryRaw`SELECT id FROM "Booking" WHERE status = 'CONFIRMED' AND end_date < NOW() LIMIT 200 FOR UPDATE SKIP LOCKED`;
  }

  async getOverlapping(startDate: Date, endDate: Date, propertyId: string) {
    return !!(await this.db.booking.findFirst({
      where: {
        propertyId,
        status: {
          in: ['CONFIRMED', 'PAID', 'PENDING'],
        },
        startDate: {
          lt: endDate,
        },
        endDate: {
          gt: startDate,
        },
      },
      select: {
        id: true,
      },
    }));
  }

  async save(entity: BookingEntity): Promise<void> {
    await this.db.booking.upsert({
      update: {
        status: entity.status,
      },
      where: {
        id: entity.id.toString(),
      },
      create: {
        id: entity.id.toString(),
        status: entity.status,
        amountDue: entity.data.totalPrice,
        priceAtMoment: entity.data.priceAtMoment,
        userId: entity.data.userId,
        propertyId: entity.data.propertyId,
        startDate: entity.data.dateData.startDate,
        endDate: entity.data.dateData.endDate,
        days: entity.data.dateData.days,
      },
    });

    await this.uploadEvents(entity);
  }

  async getEntityById(id: string): Promise<BookingEntity | null> {
    const data = (await this.db.$queryRaw`
    SELECT 
      "Booking".id, "Booking".user_id, 
      "Booking".property_id AS "propertyId", "Booking".price_at_moment AS "priceAtTheMoment", 
      "Booking".amount_due AS "amountDue", "Booking".days, 
      "Booking".start_date AS "startDate", "Booking".end_date AS "endDate", 
      "Booking".status, "Property".host_Id AS "hostId"
    FROM "Booking"
    INNER JOIN "Property" ON "Booking".property_id="Property".id 
    WHERE "Booking".id = ${id}
    FOR UPDATE
    `[0]) as IDataReturnType;
    if (!data) return null;
    const dataId = new BookingId(data.id);
    return BookingMapper.toEntity({
      ...data,
      id: dataId,
      priceAtMoment: Number(data.priceAtMoment),
      totalPrice: Number(data.amountDue),
    });
  }

  private async uploadEvents(aggregate: BookingEntity): Promise<void> {
    const events = aggregate.getUncommittedEvents();
    const data = DomainEventOutboxMapper.toOutboxBatch(events);
    await this.outbox.createBatch(data);
  }
}
