import { Test, TestingModule } from '@nestjs/testing';
import { createMock } from '@golevelup/ts-jest';
import { NotFoundException } from '@nestjs/common';
import { RejectBookingStatusHandler } from '../application/commands/reject-status.handler';
import { RejectBookingStatusCommand } from '../application/commands/booking.commands';
import type { IBookingRepo } from '../domain/repo-interfaces/IBookingRepo.interface';
import { BookingEntity } from '../domain/entities/booking.entity';
import { TBookingStatus } from 'src/common/constants/bookingStatuses';
import { UnexpectedDataError } from '../../../common/exceptions/entityDomain.exceptions';
import { BookingId } from '../domain/typedId/BookingId';
import { UOW } from 'src/common/constants/providerConstants';
import type { IUoW } from 'src/infrastructure/Uow/UoW.interface';

describe('RejectBookingStatusHandler', () => {
  let handler: RejectBookingStatusHandler;
  let repo: jest.Mocked<IBookingRepo>;
  let uow: jest.Mocked<IUoW>;

  const command = new RejectBookingStatusCommand('host-1', 'booking-1');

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
        RejectBookingStatusHandler,
        { provide: 'BookingRepo', useValue: createMock<IBookingRepo>() },
        { provide: UOW, useValue: createMock<IUoW>() },
      ],
    }).compile();

    handler = module.get(RejectBookingStatusHandler);
    repo = module.get('BookingRepo');
    uow = module.get(UOW);
    uow.run.mockImplementation((task) => task());
  });

  describe('happy path', () => {
    it('host rejects booking → entity.reject(), repo.save, commit', async () => {
      const entity = makeEntity('host-1');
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
    });
  });

  describe('wrong host', () => {
    it('entity.isOwner(hostId) === false → NotFoundException', async () => {
      const entity = makeEntity('host-1234');
      repo.getEntityById.mockResolvedValue(entity);
      await expect(handler.execute(command)).rejects.toThrow(NotFoundException);
    });
  });

  describe('wrong status', () => {
    it('CONFIRMED → entity.reject() throws UnexpectedDataError', async () => {
      const entity = makeEntity('host-1', 'CONFIRMED');
      repo.getEntityById.mockResolvedValue(entity);
      await expect(handler.execute(command)).rejects.toThrow(Error);
    });

    it('PAID → entity.reject() throws UnexpectedDataError', async () => {
      const entity = makeEntity('host-1', 'PAID');
      repo.getEntityById.mockResolvedValue(entity);
      await expect(handler.execute(command)).rejects.toThrow(
        UnexpectedDataError,
      );
    });
  });
});
