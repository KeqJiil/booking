import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ExpireBookingStatusCommand } from './booking.commands';
import { Inject, NotFoundException } from '@nestjs/common';
import type { IBookingRepo } from '../../domain/repo-interfaces/IBookingRepo.interface';
import { UOW } from 'src/common/constants/providerConstants';
import type { IUoW } from 'src/infrastructure/Uow/UoW.interface';

@CommandHandler(ExpireBookingStatusCommand)
export class ExpireBookingHandler implements ICommandHandler<ExpireBookingStatusCommand> {
  constructor(
    @Inject(UOW) private readonly uow: IUoW,
    @Inject('BookingRepo') private readonly repo: IBookingRepo,
  ) {}

  async execute(command: ExpireBookingStatusCommand): Promise<void> {
    await this.uow.run(async () => {
      const entity = await this.repo.getEntityById(command.id);
      if (!entity) throw new NotFoundException();
      entity.expire(new Date());
      await this.repo.save(entity);
      entity.commit();
    });
  }
}
