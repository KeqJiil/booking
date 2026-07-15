import { BadRequestException, Inject, NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CancelBookingStatusCommand } from './booking.commands';
import type { IBookingRepo } from '../../domain/repo-interfaces/IBookingRepo.interface';
import { UOW } from '../../../../common/constants/providerConstants';
import type { IUoW } from 'src/infrastructure/Uow/UoW.interface';

@CommandHandler(CancelBookingStatusCommand)
export class CancelBookingHandler implements ICommandHandler<CancelBookingStatusCommand> {
  constructor(
    @Inject(UOW) private readonly uow: IUoW,
    @Inject('BookingRepo') private readonly repo: IBookingRepo,
  ) {}

  async execute(command: CancelBookingStatusCommand): Promise<any> {
    await this.uow.run(async () => {
      const entity = await this.repo.getEntityById(command.bookingId);
      if (!entity || !entity.isBooker(command.userId))
        throw new NotFoundException();
      try {
        entity.cancel(command.note);
      } catch (e) {
        throw new BadRequestException(e);
      }
      await this.repo.save(entity);
    });
  }
}
