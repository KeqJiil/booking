import { Inject, NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import type { IBookingRepo } from '../../domain/repo-interfaces/IBookingRepo.interface';
import { RejectBookingStatusCommand } from './booking.commands';
import { UOW } from 'src/common/constants/providerConstants';
import type { IUoW } from 'src/infrastructure/Uow/UoW.interface';

@CommandHandler(RejectBookingStatusCommand)
export class RejectBookingStatusHandler implements ICommandHandler<RejectBookingStatusCommand> {
  constructor(
    @Inject(UOW) private readonly uow: IUoW,
    @Inject('BookingRepo') private readonly repo: IBookingRepo,
  ) {}

  async execute(command: RejectBookingStatusCommand): Promise<any> {
    await this.uow.run(async () => {
      const entity = await this.repo.getEntityById(command.bookingId);
      if (!entity || !entity.isOwner(command.hostId))
        throw new NotFoundException();
      entity.reject(command.note);
      await this.repo.save(entity);
    });
  }
}
