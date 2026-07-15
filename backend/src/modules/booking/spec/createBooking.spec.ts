import { Test, TestingModule } from '@nestjs/testing';
import { createMock } from '@golevelup/ts-jest';
import { CreateBookingHandler } from '../application/commands/create-booking.handler';
import { CreateBookingCommand } from '../application/commands/booking.commands';
import type { IBookingRepo } from '../domain/repo-interfaces/IBookingRepo.interface';
import type { IPropertyAdapterToBooking } from '../domain/repo-interfaces/IPropertyAdapter.interface';
import { UOW } from '../../../common/constants/providerConstants';
import type { IUoW } from 'src/infrastructure/Uow/UoW.interface';
import { ConflictException } from '@nestjs/common';

describe('CreateBookingHandler', () => {
  let handler: CreateBookingHandler;
  let repo: jest.Mocked<IBookingRepo>;
  let propertyAdapter: jest.Mocked<IPropertyAdapterToBooking>;
  let uow: jest.Mocked<IUoW>;

  const baseCommand = new CreateBookingCommand(
    {
      propertyId: 'prop-1',
      userId: 'user-1',
      startDate: new Date('2026-07-01'),
      endDate: new Date('2026-07-05'),
    },
    'idempotency-key-123',
  );

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateBookingHandler,
        { provide: 'BookingRepo', useValue: createMock<IBookingRepo>() },
        {
          provide: 'PropertyAdapter',
          useValue: createMock<IPropertyAdapterToBooking>(),
        },
        { provide: UOW, useValue: createMock<IUoW>() },
      ],
    }).compile();

    handler = module.get(CreateBookingHandler);
    repo = module.get('BookingRepo');
    propertyAdapter = module.get('PropertyAdapter');
    uow = module.get(UOW);
    uow.run.mockImplementation((task) => task());
  });

  describe('happy path', () => {
    it('creates booking and saves it', async () => {
      propertyAdapter.getData.mockResolvedValue({
        price: 100,
        hostId: 'host-1',
      });
      repo.getOverlapping.mockResolvedValue(false);
      repo.save.mockResolvedValue(undefined);
      await handler.execute(baseCommand);
      expect(repo.save).toHaveBeenCalledTimes(1);
      expect(uow.run).toHaveBeenCalledTimes(1);
    });
  });

  describe('overlapping dates', () => {
    it('overlapping dates → ConflictException', async () => {
      propertyAdapter.getData.mockResolvedValue({
        price: 100,
        hostId: 'host-1',
      });
      repo.getOverlapping.mockResolvedValue(true);
      await expect(handler.execute(baseCommand)).rejects.toThrow(
        ConflictException,
      );
      expect(repo.save).not.toHaveBeenCalled();
    });
  });

  describe('property adapter error', () => {
    it('PropertyAdapter throws', async () => {
      propertyAdapter.getData.mockImplementation(() => {
        throw new Error('Property not found');
      });
      await expect(handler.execute(baseCommand)).rejects.toThrow();
      expect(repo.save).not.toHaveBeenCalled();
    });
  });

  describe('save fails', () => {
    it('repo.save throws error', async () => {
      propertyAdapter.getData.mockResolvedValue({
        price: 100,
        hostId: 'host-1',
      });
      repo.getOverlapping.mockResolvedValue(false);
      repo.save.mockImplementation(() => {
        throw new Error('Something went wrong');
      });
      await expect(handler.execute(baseCommand)).rejects.toThrow();
    });
  });
});
