import { Test, TestingModule } from '@nestjs/testing';
import { createMock } from '@golevelup/ts-jest';
import { ConfirmBookingStatusHandler } from '../application/commands/confirm-status.handler';
import { ConfirmBookingStatusCommand } from '../application/commands/booking.commands';
import type { IBookingRepo } from '../domain/repo-interfaces/IBookingRepo.interface';
import { BookingEntity } from '../domain/entities/booking.entity';
import { TBookingStatus } from 'src/common/constants/bookingStatuses';
import { NotFoundException } from '@nestjs/common';
import { UnexpectedDataError } from '../../../common/exceptions/entityDomain.exceptions';
import { BookingId } from '../domain/typedId/BookingId';
import { UOW } from 'src/common/constants/providerConstants';
import type { IUoW } from 'src/infrastructure/Uow/UoW.interface';

describe('ConfirmBookingStatusHandler', () => {
  let handler: ConfirmBookingStatusHandler;
  let repo: jest.Mocked<IBookingRepo>;
  let uow: jest.Mocked<IUoW>;

  const command = new ConfirmBookingStatusCommand('host-1', 'booking-1');

  const makeEntity = (hostId: string, status: TBookingStatus = 'PENDING') =>
    BookingEntity.fromDB({
      id: new BookingId('booking-1'),
      userId: 'user-1',
      hostId,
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
        ConfirmBookingStatusHandler,
        { provide: 'BookingRepo', useValue: createMock<IBookingRepo>() },
        { provide: UOW, useValue: createMock<IUoW>() },
      ],
    }).compile();

    handler = module.get(ConfirmBookingStatusHandler);
    repo = module.get('BookingRepo');
    uow = module.get(UOW);
    uow.run.mockImplementation((task) => task());
  });

  describe('happy path', () => {
    it('host confirms booking → entity.confirm(), repo.save, commit', async () => {
      const entity = makeEntity('host-1');
      repo.getEntityById.mockResolvedValue(entity);
      repo.save.mockResolvedValue(undefined);
      jest.spyOn(entity, 'confirm');
      jest.spyOn(entity, 'commit');
      await handler.execute(command);
      expect(repo.save).toHaveBeenCalledTimes(1);
      expect(uow.run).toHaveBeenCalledTimes(1);
    });
  });

  describe('entity not found', () => {
    it('repo.getEntityById returns null → NotFoundException', async () => {
      repo.getEntityById.mockResolvedValue(null);
      await expect(handler.execute(command)).rejects.toThrow(NotFoundException);
      expect(repo.save).not.toHaveBeenCalled();
    });
  });

  describe('wrong host', () => {
    it('entity.isOwner(hostId) === false → NotFoundException', async () => {
      const entity = makeEntity('host-12323');
      repo.getEntityById.mockResolvedValue(entity);
      await expect(handler.execute(command)).rejects.toThrow(NotFoundException);
      expect(repo.save).not.toHaveBeenCalled();
    });
  });

  describe('wrong status', () => {
    it('entity with status CONFIRMED → entity.confirm() throws UnexpectedDataError', async () => {
      const entity = makeEntity('host-1', 'CONFIRMED');
      repo.getEntityById.mockResolvedValue(entity);
      await expect(handler.execute(command)).rejects.toThrow(
        UnexpectedDataError,
      );
      expect(repo.save).not.toHaveBeenCalled();
    });
  });
});
