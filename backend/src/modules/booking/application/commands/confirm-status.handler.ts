import { Inject, NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import type { IBookingRepo } from '../../domain/repo-interfaces/IBookingRepo.interface';
import { ConfirmBookingStatusCommand } from './booking.commands';
import { UOW } from 'src/common/constants/providerConstants';
import type { IUoW } from 'src/infrastructure/Uow/UoW.interface';

@CommandHandler(ConfirmBookingStatusCommand)
export class ConfirmBookingStatusHandler implements ICommandHandler<ConfirmBookingStatusCommand> {
  constructor(
    @Inject(UOW) private readonly uow: IUoW,
    @Inject('BookingRepo') private readonly repo: IBookingRepo,
  ) {}

  async execute(command: ConfirmBookingStatusCommand): Promise<any> {
    await this.uow.run(async () => {
      const entity = await this.repo.getEntityById(command.bookingId);
      if (!entity || !entity.isOwner(command.hostId))
        throw new NotFoundException();
      entity.confirm();
      await this.repo.save(entity);
    });
  }
}
