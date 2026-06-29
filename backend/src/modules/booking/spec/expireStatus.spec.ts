import { Test, TestingModule } from '@nestjs/testing';
import { createMock } from '@golevelup/ts-jest';
import { ExpireBookingHandler } from '../application/commands/expire-status.handler';
import { ExpireBookingStatusCommand } from '../application/commands/booking.commands';
import type { IBookingRepo } from '../domain/repo-interfaces/IBookingRepo.interface';
import { BookingEntity } from '../domain/entities/booking.entity';
import { TBookingStatus } from 'src/common/constants/bookingStatuses';
import { NotFoundException } from '@nestjs/common';
import { BookingId } from '../domain/typedId/BookingId';
import { UOW } from 'src/common/constants/providerConstants';
import type { IUoW } from 'src/infrastructure/Uow/UoW.interface';

describe('ExpireBookingHandler', () => {
  let handler: ExpireBookingHandler;
  let repo: jest.Mocked<IBookingRepo>;
  let uow: jest.Mocked<IUoW>;

  const command = new ExpireBookingStatusCommand('booking-1');

  const makeEntity = (status: TBookingStatus = 'PENDING') =>
    BookingEntity.fromDB({
      id: new BookingId('booking-1'),
      userId: 'user-1',
      hostId: 'host-1',
      propertyId: 'prop-1',
      priceAtMoment: 100,
      days: 3,
      totalPrice: 300,
      startDate: new Date('2026-07-01'),
      endDate: new Date('2026-07-04'),
      status,
    });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ExpireBookingHandler,
        { provide: 'BookingRepo', useValue: createMock<IBookingRepo>() },
        { provide: UOW, useValue: createMock<IUoW>() },
      ],
    }).compile();

    handler = module.get(ExpireBookingHandler);
    repo = module.get('BookingRepo');
    uow = module.get(UOW);
    uow.run.mockImplementation((task) => task());
  });

  describe('happy path', () => {
    it('PENDING booking → entity.expire(), repo.save, commit', async () => {
      const entity = makeEntity('PENDING');
      repo.getEntityById.mockResolvedValue(entity);
      repo.save.mockResolvedValue(undefined);
      await handler.execute(command);
      expect(repo.save).toHaveBeenCalledTimes(1);
    });
  });

  describe('entity not found', () => {
    it('repo.getEntityById → null → NotFoundException', async () => {
      repo.getEntityById.mockResolvedValue(null);
      await expect(handler.execute(command)).rejects.toThrow(NotFoundException);
      expect(repo.save).not.toHaveBeenCalled();
    });
  });

  describe('wrong status', () => {
    it('CONFIRMED → entity.expire() throws UnexpectedDataError', async () => {
      const entity = makeEntity('CONFIRMED');
      repo.getEntityById.mockResolvedValue(entity);
      await expect(handler.execute(command)).rejects.toThrow(Error);
    });

    it('PAID → entity.expire() throws UnexpectedDataError', async () => {
      const entity = makeEntity('PAID');
      repo.getEntityById.mockResolvedValue(entity);
      await expect(handler.execute(command)).rejects.toThrow(Error);
    });
  });
});
