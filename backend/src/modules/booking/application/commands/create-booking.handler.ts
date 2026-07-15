import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CreateBookingCommand } from './booking.commands';
import { ConflictException, Inject } from '@nestjs/common';
import type { IBookingRepo } from '../../domain/repo-interfaces/IBookingRepo.interface';
import { BookingEntity } from '../../domain/entities/booking.entity';
import type { IPropertyAdapterToBooking } from '../../domain/repo-interfaces/IPropertyAdapter.interface';
import { UOW } from 'src/common/constants/providerConstants';
import type { IUoW } from 'src/infrastructure/Uow/UoW.interface';
import { BookingId } from '../../domain/typedId/BookingId';
import { randomUUID } from 'crypto';

@CommandHandler(CreateBookingCommand)
export class CreateBookingHandler implements ICommandHandler<CreateBookingCommand> {
  constructor(
    @Inject(UOW) private readonly uow: IUoW,
    @Inject('BookingRepo') private readonly repo: IBookingRepo,
    @Inject('PropertyAdapter')
    private readonly PropertyProviderAdapter: IPropertyAdapterToBooking,
  ) {}

  async execute(command: CreateBookingCommand): Promise<void> {
    await this.uow.run(async () => {
      const additionalData = await this.PropertyProviderAdapter.getData(
        command.data.propertyId,
      );
      const id = new BookingId(randomUUID());
      const entity = BookingEntity.create(id, {
        ...command.data,
        priceAtMoment: additionalData.price,
        hostId: additionalData.hostId,
      });
      if (
        await this.repo.getOverlapping(
          entity.data.dateData.startDate,
          entity.data.dateData.endDate,
          entity.data.propertyId,
        )
      )
        throw new ConflictException('Overlap dates');
      await this.repo.save(entity);
    });
  }
}
