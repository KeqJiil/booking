// E2E TEST
// Отличие от integration: здесь поднимается весь NestJS app через HTTP.
// Тесты идут через настоящий HTTP-стек: роутинг, guards, pipes, interceptors.
// Мокаем только Stripe (внешний API) — всё остальное реальное.
//
// Запуск: убедись что DATABASE_URL указывает на тестовую БД, затем:
//   npx jest billing.e2e

import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  ExecutionContext,
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import * as request from 'supertest';
import * as cookieParser from 'cookie-parser';
import { AppModule } from 'src/app.module';
import { PrismaService } from 'src/database/prisma.service';
import { STRIPE_PAYMENT_CLIENT } from 'src/common/constants/providerConstants';
import { MyAuthGuard } from 'src/common/guards/MyAuthGuard.guard';
import { exceptionFlattener } from 'src/common/pipes/exceptionFactory';

// Тестовый пользователь — инжектируется через мок-guard, не логинимся реально
const TEST_USER = { id: 'e2e-test-user-id', role: 'USER' as const };

// Мок Stripe — не хотим реальных обращений к Stripe в тестах
const stripeMock = {
  getUser: jest.fn(),
  createUser: jest.fn(),
  createSession: jest.fn(),
  handleRefund: jest.fn(),
  verifyWebhook: jest.fn(),
};

describe('[E2E] Billing', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  // ─── Инициализация приложения ─────────────────────────────────────────────
  // Ключевое отличие от unit/integration: мы создаём весь NestJS app.
  // Запросы проходят через реальный HTTP-стек.
  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      // overrideProvider: заменяем Stripe на мок — иначе тесты будут
      // обращаться к реальному Stripe API с реальными ключами
      .overrideProvider(STRIPE_PAYMENT_CLIENT)
      .useValue(stripeMock)

      // overrideGuard: вместо реальной JWT-проверки инжектируем тестового юзера.
      // Это стандартный паттерн для e2e — не нужно делать register/login в каждом тесте.
      .overrideGuard(MyAuthGuard)
      .useValue({
        canActivate: (ctx: ExecutionContext) => {
          const req = ctx.switchToHttp().getRequest();
          req.user = TEST_USER; // именно это читает @AccessInfo('id')
          return true;
        },
      })
      .compile();

    // createNestApplication + те же настройки что в main.ts
    app = module.createNestApplication({ rawBody: true });
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
        exceptionFactory: (errs) =>
          new BadRequestException({
            statusCode: 400,
            message: 'Validation failed',
            errors: exceptionFlattener(errs),
          }),
      }),
    );
    app.use(cookieParser());
    await app.init();

    prisma = module.get(PrismaService);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ─── GET /billing/list ────────────────────────────────────────────────────

  describe('GET /billing/list', () => {
    it('200 — возвращает пустой массив когда у юзера нет платежей', async () => {
      // supertest — делаем настоящий HTTP-запрос к поднятому приложению
      const { body } = await request(app.getHttpServer())
        .get('/billing/list')
        .expect(200);

      expect(Array.isArray(body)).toBe(true);
    });
  });

  // ─── GET /billing/account ─────────────────────────────────────────────────

  describe('GET /billing/account', () => {
    it('200 — возвращает Stripe customer ID', async () => {
      // Stripe мок отдаёт customer ID — в unit-тесте мы бы мокали сервис напрямую,
      // в e2e — мокаем провайдер и делаем реальный HTTP-запрос
      stripeMock.getUser.mockResolvedValue('cus_test_e2e_123');

      const { body } = await request(app.getHttpServer())
        .get('/billing/account')
        .expect(200);

      expect(body).toBe('cus_test_e2e_123');
      expect(stripeMock.getUser).toHaveBeenCalledWith(TEST_USER.id);
    });

    it('404 — у юзера нет Stripe аккаунта', async () => {
      // Stripe ничего не нашёл → сервис бросает NotFoundException → 404
      stripeMock.getUser.mockResolvedValue(null);

      await request(app.getHttpServer())
        .get('/billing/account')
        .expect(404);
    });
  });

  // ─── POST /billing — валидация ────────────────────────────────────────────

  describe('POST /billing — создание аккаунта', () => {
    it('400 — невалидный email', async () => {
      // ValidationPipe отклоняет запрос ещё до вызова сервиса —
      // e2e тест проверяет что pipe корректно настроен в app
      const { body } = await request(app.getHttpServer())
        .post('/billing')
        .set('X-Idempotency-Key', 'test-key-123')
        .send({ email: 'not-an-email' })
        .expect(400);

      expect(body.message).toBe('Validation failed');
    });

    it('400 — тело запроса без поля email', async () => {
      await request(app.getHttpServer())
        .post('/billing')
        .set('X-Idempotency-Key', 'test-key-123')
        .send({})
        .expect(400);
    });
  });
});
