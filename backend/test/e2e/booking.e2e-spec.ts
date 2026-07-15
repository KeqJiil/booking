// E2E TEST — требует полный стек
// Флоу: создать property → создать booking → confirm → pay → complete
// Флоу негатив: перекрытие дат, неправильные права

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from 'src/app.module';

describe('[E2E] Booking', () => {
  let app: INestApplication;
  let hostCookie: string;
  let userCookie: string;
  let propertyId: string;
  let bookingId: string;

  beforeAll(async () => {
    // TODO: создай и подними app (как в auth.e2e-spec.ts)
    // TODO: зарегистрируй и залогинь двух юзеров: host и user
    //       host → hostCookie
    //       user → userCookie
    // TODO: создай property от имени host → propertyId
  });

  afterAll(async () => {
    // TODO: await app.close()
  });

  describe('POST /booking — создание бронирования', () => {
    it('201 — юзер успешно бронирует property', async () => {
      // TODO: POST /booking с { propertyId, startDate, endDate } и userCookie
      // TODO: ожидай 201
      // TODO: сохрани bookingId из response
    });

    it('409 — перекрывающиеся даты', async () => {
      // TODO: POST /booking с теми же датами снова → 409 Conflict
    });

    it('400 — невалидные даты (endDate раньше startDate)', async () => {
      // TODO: POST /booking с endDate < startDate → 400
    });

    it('401 — неавторизованный запрос', async () => {
      // TODO: POST /booking без cookie → 401
    });
  });

  describe('PATCH /booking/:id/confirm — подтверждение хостом', () => {
    it('200 — хост подтверждает бронирование', async () => {
      // TODO: PATCH /booking/:bookingId/confirm с hostCookie → 200
    });

    it('404 — юзер (не хост) пытается подтвердить', async () => {
      // TODO: PATCH /booking/:bookingId/confirm с userCookie → 404
    });

    it('404 — несуществующий bookingId', async () => {
      // TODO: PATCH /booking/nonexistent/confirm с hostCookie → 404
    });
  });

  describe('PATCH /booking/:id/cancel — отмена юзером', () => {
    it('200 — юзер отменяет своё бронирование', async () => {
      // ПРИМЕЧАНИЕ: создай отдельное бронирование для этого теста
      // TODO: создай новое booking, затем PATCH cancel с userCookie → 200
    });

    it('404 — хост пытается отменить (не его роль)', async () => {
      // TODO: PATCH /booking/:id/cancel с hostCookie → 404
    });
  });

  describe('PATCH /booking/:id/pay — оплата', () => {
    it('200 — юзер оплачивает подтверждённое бронирование', async () => {
      // ТРЕБУЕТ: у юзера должен быть Stripe customerId
      // TODO: через billing endpoint создай payment account для юзера
      // TODO: PATCH /booking/:bookingId/pay с userCookie → 200
      // ПОДСКАЗКА: в тестах можно напрямую обновить БД чтобы сменить статус
    });

    it('404 — оплата без подтверждения (статус PENDING)', async () => {
      // TODO: создай новое booking (статус PENDING)
      // TODO: PATCH /booking/:id/pay → 404 или 400
    });
  });

  describe('GET /booking — получение бронирований', () => {
    it('200 — юзер получает свои бронирования', async () => {
      // TODO: GET /booking/my с userCookie → 200 + массив
    });

    it('200 — хост получает бронирования своей property', async () => {
      // TODO: GET /booking/property/:propertyId с hostCookie → 200 + массив
    });

    it('401 — неавторизованный запрос', async () => {
      // TODO: GET /booking/my без cookie → 401
    });
  });

  describe('POST /booking — idempotency', () => {
    it('повторный запрос с тем же idempotency-key → 201, бронирование не дублируется', async () => {
      // TODO: POST /booking с Idempotency-Key заголовком
      // TODO: повторный POST с тем же ключом
      // TODO: проверь что в БД создано только 1 бронирование
    });
  });
});
