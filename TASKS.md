# Tasks

## Active

- [ ] **Определить доменную модель событий** - что несёт каждое событие (snapshot агрегата vs узкий payload), версионирование схемы, отличие Single vs Dual recipient. Зафиксировать и не пересматривать в процессе. Кандидат на отдельный ADR.
- [ ] **Добавить Schema Registry в notifications** - подключить @kafkajs/confluent-schema-registry, зарегистрировать схемы под топики согласно доменной модели (зависит от предыдущей задачи)
- [ ] **Создать общий OutboxModule в backend** - унифицировать паттерн из billing (billingOutbox.cron.ts) в переиспользуемый модуль для auth/booking/property/review/chat
- [ ] **Мигрировать auth/booking/property/review/chat с EventEmitter2 на Outbox** - заменить eventEmitter.emit(...) и bridges (auth.bridge, booking.bridge, chat.bridge, property.bridge, review.bridge) на запись в outbox в той же транзакции
- [ ] **Добавить Kafka producer + poller в backend** - подключить kafkajs (уже в зависимостях, не используется в src), poller по аналогии с OutboxPoller в notifications
- [ ] **Обновить notifications под новый контракт событий** - переписать SingleRecipientHandler/DualRecipientHandler и payload-типы под новую доменную форму, обновить тесты
- [ ] **Поднять Kafka + Schema Registry в docker-compose** - добавить сервисы в корневой docker-compose.yml, прописать KAFKA_BROKERS и связанные env в backend и notifications
- [ ] **Сквозные e2e тесты backend → Kafka → notifications** - полный путь для всех 7 топиков: домен-действие → outbox → Kafka → consumer → outbox/inbox → доставка по каналу

## Waiting On

## Someday

## Done
