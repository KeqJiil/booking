import { Inject, NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { PayBookingStatusCommand } from './booking.commands';
import type { IBookingRepo } from '../../domain/repo-interfaces/IBookingRepo.interface';
import { UOW } from 'src/common/constants/providerConstants';
import type { IUoW } from 'src/infrastructure/Uow/UoW.interface';

@CommandHandler(PayBookingStatusCommand)
export class PayBookingStatusHandler implements ICommandHandler<PayBookingStatusCommand> {
  constructor(
    @Inject(UOW) private readonly uow: IUoW,
    @Inject('BookingRepo') private readonly repo: IBookingRepo,
  ) {}

  async execute(command: PayBookingStatusCommand): Promise<any> {
    await this.uow.run(async () => {
      const entity = await this.repo.getEntityById(command.bookingId);
      if (!entity || !entity.isBooker(command.userId))
        throw new NotFoundException();
      entity.pay(command.paymentId);
      await this.repo.save(entity);
    });
  }
}
