// E2E TEST — требует полный стек: PostgreSQL + Redis + BullMQ
// Запуск: docker-compose up -d && npm run test:e2e
// Используй отдельную тестовую БД через .env.test

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from 'src/app.module';

describe('[E2E] Auth', () => {
  let app: INestApplication;
  let accessCookie: string;

  // Тестовый юзер — используй уникальный email чтобы не конфликтовать
  const testUser = {
    email: `e2e-test-${Date.now()}@example.com`,
    password: 'StrongPass123!',
    username: `e2euser${Date.now()}`,
  };

  beforeAll(async () => {
    // TODO: создай TestingModule с AppModule
    // TODO: app = module.createNestApplication()
    // TODO: настрой pipes/filters как в main.ts (ValidationPipe и т.д.)
    // TODO: await app.init()
  });

  afterAll(async () => {
    // TODO: await app.close()
  });

  describe('POST /auth/register', () => {
    it('201 — успешная регистрация', async () => {
      // TODO: await request(app.getHttpServer())
      //         .post('/auth/register')
      //         .send(testUser)
      //         .expect(201)
    });

    it('409 — повторная регистрация с тем же email', async () => {
      // TODO: повторный запрос с тем же email → 409 Conflict
    });

    it('400 — невалидный email', async () => {
      // TODO: { email: 'not-an-email', password: '...', username: '...' } → 400
    });

    it('400 — слишком короткий пароль', async () => {
      // TODO: { email: '...', password: '123', username: '...' } → 400
    });
  });

  describe('POST /auth/login (до верификации)', () => {
    it('403 или 401 — логин без верификации email', async () => {
      // TODO: попробуй залогиниться с testUser до верификации
      // TODO: ожидай 401 или 403 (зависит от реализации)
    });
  });

  describe('POST /auth/verify', () => {
    it('200 — успешная верификация с токеном', async () => {
      // TODO: получи верификационный токен из Redis или БД напрямую
      //       (в тестах это допустимо)
      // TODO: POST /auth/verify с токеном → 200
    });

    it('400 — невалидный токен', async () => {
      // TODO: POST /auth/verify с { token: 'fake-token' } → 400 или 404
    });
  });

  describe('POST /auth/login (после верификации)', () => {
    it('200 — успешный логин, получаем cookies', async () => {
      // TODO: POST /auth/login с testUser credentials
      // TODO: ожидай 200
      // TODO: сохрани Set-Cookie заголовок → accessCookie = response.headers['set-cookie']
    });

    it('401 — неправильный пароль', async () => {
      // TODO: POST /auth/login с { email: testUser.email, password: 'wrong-password' } → 401
    });

    it('404 — несуществующий email', async () => {
      // TODO: POST /auth/login с { email: 'nobody@example.com', password: '...' } → 404
    });
  });

  describe('POST /auth/refresh (авторизованный запрос)', () => {
    it('200 — обновляет сессию и возвращает новые cookies', async () => {
      // TODO: используй accessCookie из предыдущего теста
      // TODO: POST /auth/refresh с cookie → 200 + новые cookies
    });

    it('401 — без cookie', async () => {
      // TODO: POST /auth/refresh без cookie → 401
    });
  });

  describe('POST /auth/logout', () => {
    it('200 — успешный logout, очищает cookie', async () => {
      // TODO: POST /auth/logout с accessCookie → 200
      // TODO: проверь что после logout refresh возвращает 401
    });
  });

  describe('POST /auth/forgot-password', () => {
    it('200 — отправляет письмо (письмо проверить через queue или Redis)', async () => {
      // TODO: POST /auth/forgot-password с { email: testUser.email } → 200
      // TODO: (опционально) проверь что задача добавлена в BullMQ очередь
    });

    it('200 — несуществующий email (не раскрываем информацию)', async () => {
      // TODO: POST /auth/forgot-password с несуществующим email → тоже 200
    });
  });
});
