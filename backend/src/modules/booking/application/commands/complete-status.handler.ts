import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CompleteBookingStatusCommand } from './booking.commands';
import type { IBookingRepo } from '../../domain/repo-interfaces/IBookingRepo.interface';
import { Logger } from 'nestjs-pino';
import { UOW } from '../../../../common/constants/providerConstants';
import type { IUoW } from '../../../../infrastructure/Uow/UoW.interface';

@CommandHandler(CompleteBookingStatusCommand)
export class CompleteBookingStatusHandler implements ICommandHandler<CompleteBookingStatusCommand> {
  constructor(
    @Inject('BookingRepo') private readonly repo: IBookingRepo,
    @Inject(UOW) private readonly uow: IUoW,
    private readonly logger: Logger,
  ) {}

  async execute(command: CompleteBookingStatusCommand): Promise<any> {
    for (const id of command.idsArr) {
      try {
        await this.uow.run(async () => {
          const entity = await this.repo.getEntityById(id.id);
          if (!entity) return;
          entity.complete();
          await this.repo.save(entity);
        });
      } catch (err) {
        this.logger.error(
          { err, bookingId: id },
          `Error during complete booking in id ${id.id}`,
        );
      }
    }
  }
}
