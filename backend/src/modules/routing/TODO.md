# Routing module — TODO

Центральный poller/маршрутизатор outbox-событий (заменит пер-модульные cron'ы вроде `billingOutbox.cron.ts`).

## Что должен делать
1. **Poll** таблицы `Outbox` (батчами, `FOR UPDATE SKIP LOCKED` уже реализован в `OutboxRepository.getOutbox`) по всем типам событий — `ISharedEventNames`, а не по одному модулю.
2. **Route** каждое событие по типу:
   - сейчас → соответствующая BullMQ-очередь (`billing`, `booking`, `chat`, `review`, `property`, notifications);
   - потом → Kafka topic (topic per aggregate: `booking.events`, `billing.events`, `user.events`, ...), ключ партиции = `itemId`, заголовок `correlationId`.
3. **Retry/DLQ**: логика из `handleProcessingOutboxes` (retries < 5 → повтор, иначе `markFailed`) переезжает сюда и становится общей.
4. Пер-модульные крон-поллеры (billing) удаляются после переключения на routing.

## Маршруты, которые сейчас живут в EventEmitter2-мостах (удалить мосты после переноса)
- `BOOKING_CREATED` → delayed job в `booking` queue (экспирация) — см. `booking.bridge.ts`
- `BOOKING_CONFIRMED` → `chat` queue (создание чата) — см. `chat.bridge.ts`
- `BOOKING_COMPLETED` → redis-кэш "able to review" + `review` queue — см. `review.bridge.ts`
- `PROPERTY_IMAGES_ADDED/DELETED` → `property` queue — см. `property.bridge.ts`
- `AUTH_USER_REGISTERED / ACCOUNT_VERIFIED / PASSWORD_CHANGED` → notification flow (mail-модуль удалён!) — см. `auth.bridge.ts`
