// INTEGRATION TEST — требует реальный PostgreSQL
// Цель: проверить логику getOverlapping — ключевую защиту от двойных бронирований
// + базовый цикл save/getEntityById

import { PrismaService } from 'src/infrastructure/database/prisma.service';
import { PrismaBookingRepository } from 'src/modules/booking/infrastructure/repositories/PrismaBooking.repository';

describe('[INTEGRATION] PrismaBookingRepository', () => {
  let prisma: PrismaService;
  let repo: PrismaBookingRepository;

  // фиксированные id для тестовых данных
  const propertyId = 'test-prop-integration';
  const userId = 'test-user-integration';
  const hostId = 'test-host-integration';

  beforeAll(async () => {
    // TODO: создай TestingModule с PrismaModule (тестовый .env)
    // TODO: prisma = module.get(PrismaService)
    // TODO: repo = module.get(PrismaBookingRepository) или new PrismaBookingRepository(prisma)
  });

  afterEach(async () => {
    // TODO: очистка: await prisma.booking.deleteMany({ where: { propertyId } })
  });

  afterAll(async () => {
    // TODO: await prisma.$disconnect()
  });

  describe('getOverlapping', () => {
    it('перекрывающиеся даты → возвращает existing booking', async () => {
      // TODO: создай Booking в БД с startDate=July 1, endDate=July 10, propertyId
      //       (через prisma.booking.create или repo.save с entity)
      // TODO: result = await repo.getOverlapping(new Date('July 3'), new Date('July 8'), propertyId, tx)
      // TODO: проверь result !== null (найдено пересечение)
    });

    it('не перекрывающиеся даты (до) → возвращает null', async () => {
      // TODO: Booking с July 10 - July 20
      // TODO: getOverlapping(July 1, July 9, propertyId) → null
    });

    it('не перекрывающиеся даты (после) → возвращает null', async () => {
      // TODO: Booking с July 1 - July 10
      // TODO: getOverlapping(July 11, July 20, propertyId) → null
    });

    it('другой propertyId → возвращает null', async () => {
      // TODO: Booking с July 1 - July 10 для propertyId='prop-A'
      // TODO: getOverlapping(July 3, July 8, 'prop-B') → null (другая property)
    });

    it('граничные даты (endDate = startDate следующего) → null (не пересекаются)', async () => {
      // TODO: Booking с July 1 - July 10
      // TODO: getOverlapping(July 10, July 20) → ?
      // ПОДСКАЗКА: проверь реальное поведение запроса, это edge case
    });
  });

  describe('save + getEntityById', () => {
    it('сохраняет entity и восстанавливает из БД', async () => {
      // TODO: создай BookingEntity.create({ propertyId, userId, hostId, ... })
      // TODO: await repo.save(entity)
      // TODO: restored = await repo.getEntityById(entity.id)
      // TODO: проверь restored !== null
      // TODO: проверь restored.data.userId === userId
      // TODO: проверь restored.status === 'PENDING'
    });
  });
});
