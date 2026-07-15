Andrew Saviuk
Sugar Hill, GA · Remote | andriksaviuk@gmail.com | +1 (470) 647-0124 | github.com/KeqJiil | linkedin.com/in/andrew-saviuk

## SUMMARY

Self-taught Backend Developer with ~1,500 hours of deliberate study in distributed systems, reliability engineering, and event-driven architecture. Naturally drawn to the hard parts of backend: what happens when things fail, how to keep data consistent across services, and why most "simple" solutions break under concurrency. Strong grasp of Domain-Driven Design, write-path correctness, and idempotency — not as buzzwords, but as tools for reasoning about system behavior. Comfortable going deep on internals: PostgreSQL MVCC, Kafka delivery semantics, NestJS DI lifecycle. Backs design decisions with disciplined testing — 89%+ statement coverage on the booking platform and 92%+ on the notification service, verified with Testcontainers-based integration tests.

## PROJECTS

**Backend Engineer — Booking Platform**  Apr 2026 – Present
NestJS · TypeScript · PostgreSQL · Redis · Apache Kafka · BullMQ · Prisma · Docker · github.com/KeqJiil/booking

- Enforced booking date-range conflict prevention at the database level using a PostgreSQL EXCLUDE constraint with a GIST index on tsrange — guaranteeing zero overlapping bookings by construction and eliminating the race-condition window present in application-level availability checks under concurrent requests.
- Implemented a transactional outbox and inbox deduplication pair (NestJS, Prisma, PostgreSQL, Kafka) across 5+ domain event types — guaranteeing at-least-once delivery with idempotent consumer semantics, eliminating dual-write inconsistency on the write side and duplicate processing on the consume side.
- Architected the domain layer following Domain-Driven Design across 3+ aggregates: explicit consistency boundaries, value objects, strongly-typed entity IDs preventing cross-domain ID substitution, and a Unit of Work pattern coordinating repository transactions.
- Designed a hybrid access/refresh token authentication system: short-lived JWT access tokens (15-min TTL, RBAC claims embedded and re-validated on every request) paired with Redis-backed sessions (7-day TTL) supporting multiple concurrent sessions per user and refresh-token rotation with a grace period for the previous token.
- Refactored a growing, overgrown auth service into one Command + Handler per use case (register, login, refresh, revoke session, etc.), removing mixed responsibilities and aligning the module with the project's existing CQRS pattern.

**Backend Engineer — Notification Microservice**  Jun 2026 – Present
Fastify · TypeScript · Apache Kafka · PostgreSQL · Redis · Kysely · github.com/KeqJiil/Notifications-microservice

- Built a standalone notification microservice with its own isolated database, consuming domain events from Kafka through an inbox pattern with idempotent processing and a dead-letter queue — handling 3+ event types with guaranteed exactly-once processing regardless of Kafka redelivery frequency.
- Designed a 3-channel delivery layer (email via Resend, SMS via Twilio, in-app via SSE) with a fan-out architecture that decouples event ingestion from channel-specific delivery, using Redis pub/sub to push real-time notifications with sub-second latency.
- Implemented type-safe data access with Kysely and runtime validation with Zod; graceful shutdown via Fastify lifecycle hooks drains in-flight work before exit, ensuring zero message loss on restart.
- Built a multi-layer test suite using Testcontainers to run integration tests against real PostgreSQL, Redis, and Kafka instances, plus end-to-end tests covering full message-delivery scenarios — achieving 92% statement coverage (93% line coverage).

## TECHNICAL SKILLS

**Languages:** TypeScript, JavaScript, SQL
**Backend:** NestJS, Fastify, Node.js, REST APIs, SSE, WebSockets (Socket.IO)
**Auth & Security:** JWT, RBAC, bcrypt
**Databases:** PostgreSQL, Redis, Prisma ORM, Kysely
**Messaging:** Apache Kafka, BullMQ, Redis Pub/Sub
**Patterns:** Domain-Driven Design (DDD), CQRS, Event-Driven Architecture, Transactional Outbox, Idempotency, Dead-Letter Queue Handling
**Tools:** Docker, Git, Jest, Testcontainers, Zod
