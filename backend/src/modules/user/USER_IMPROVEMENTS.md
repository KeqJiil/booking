# User Module — Post-Refactor Issues

Анализ того, что сломалось или стало некорректным в User модуле после выноса `AuthCredential` в отдельную таблицу.

---

## Критические баги (сломано сейчас)

### 1. `getById` в репозитории ищет по неправильному полю
**Файл:** `auth/infrastructure/repo/authData.repository.ts:64`

```ts
// Текущая реализация
async getById(id: UserId): Promise<AuthUser | null> {
  const authUser = await this.prisma.authCredential.findUnique({
    where: { id: id.toString() }, // ← ищет по authCredential.id (PK)
```

Все три вызова `getById` в хендлерах (`newPassword`, `verify`, `changePassword`) передают **userId** (FK на User), а реализация ищет по **authCredential.id** (собственный PK credential'а) — это всегда будет возвращать `null`.

**Фикс:**
```ts
where: { userId: id.toString() }, // ← должно быть так
```

---

### 2. `user.service.ts` ссылается на `user.email`, которого больше нет
**Файл:** `user/user.service.ts:125` и `:147`

```ts
// deleteUser и restoreUser
this.logger.log(`User ${user.name} ${user.email} id:${user.id} was deleted`);
```

После рефактора `email` живёт в `AuthCredential`, а не в `User`. Prisma не вернёт это поле — TypeScript выдаст ошибку типа, в runtime получишь `undefined`.

**Фикс:** убрать `user.email` из лога, оставить только `user.name` и `user.id`:
```ts
this.logger.log(`User ${user.name} id:${user.id} was deleted`);
```

---

### 3. `jwt.strategy.ts` вызывает WRITE-метод на каждый запрос
**Файл:** `auth/strategies/jwt.strategy.ts:21`

```ts
async validate(payload: IJwtAccess) {
  const user = await this.userSerive.verifyUser(payload.id); // ← UPDATE на каждый запрос!
```

`verifyUser()` делает `prisma.user.update({ data: { status: 'ALIVE' } })` — это **UPDATE** запрос при каждой проверке JWT токена. Вместо проверки это перезаписывает статус.

После auth рефактора функция "подтвердить аккаунт" — это `AuthCredential.isEmailVerified`, а `verifyUser` в UserService больше не нужна в этом контексте.

**Фикс:**
```ts
async validate(payload: IJwtAccess) {
  const user = await this.userSerive.getUserById(payload.id);
  if (!user || user.status === 'DELETED') throw new UnauthorizedException();
  return { id: user.id, role: user.role };
}
```

---

## Мёртвый код (можно удалить)

### 4. Неиспользуемый импорт bcrypt
**Файл:** `user/user.service.ts:8`

```ts
import bcrypt from 'bcrypt'; // ← нигде не используется
```

Вероятно, bcrypt был нужен когда пароль хранился в User. После рефактора — мёртвый код.

### 5. `verifyUser()` — метод без актуального вызывателя
**Файл:** `user/user.service.ts:57`

После исправления пункта 3, `verifyUser` больше не будет нигде использоваться. Если метод нужен — переименуй в `setUserAlive()` или убери совсем и используй напрямую через Prisma внутри сервиса.

---

## Архитектурные замечания

### 6. `types.ts` зависит от Auth domain
**Файл:** `user/types.ts`

```ts
import { UserId } from '../auth/domain/typedId/user.id';

export interface IUserCreate {
  userId: UserId;
  name: string;
}
```

User модуль импортирует типизированный ID из Auth домена. Это обратная зависимость — User не должен знать об Auth. `UserId` логически относится к User, а не к Auth.

**Варианты:**
- Перенести `UserId` в `src/common/typedId/userId.ts` и импортировать оттуда оба модуля
- Или использовать примитивный `string` в интерфейсе и делать `new UserId()` на уровне хендлера

---

### 7. Нет проверки `isEmailVerified` в jwt.strategy.ts
После рефактора есть два разных состояния:
- `User.status === 'ALIVE'` — аккаунт не удалён
- `AuthCredential.isEmailVerified === true` — email подтверждён

Текущий `validate()` в jwt.strategy.ts проверяет только существование пользователя. Пользователь, который зарегистрировался но не подтвердил email, не сможет залогиниться через `LoginCommandHandler` (он проверяет `authUser.isActivated()`), но если каким-то образом получит JWT — стратегия его пропустит.

Это скорее архитектурное замечание, чем баг — Login и так блокирует неверифицированных. Но стоит иметь в виду.

---

### 8. `@Body() id` вместо `@Param()` в admin endpoints
**Файл:** `user/user.controller.ts:56` и `:63`

```ts
@Delete(':id/delete')
async deleteAccount(@Body() id: string) { // ← должен быть @Param('id')

@Patch(':id/restore')
async restoreUser(@Body() id: string) { // ← то же самое
```

Параметр `:id` — это route param, не body. Эти эндпоинты будут получать `undefined` вместо ID из URL.

**Фикс:**
```ts
async deleteAccount(@Param('id') id: string)
async restoreUser(@Param('id') id: string)
```

---

## Итого по приоритету

| # | Файл | Проблема | Приоритет |
|---|------|----------|-----------|
| 1 | authData.repository.ts:64 | `getById` ищет по неправильному полю | 🔴 Критический |
| 2 | user.service.ts:125,147 | `user.email` больше не существует | 🔴 Критический |
| 3 | jwt.strategy.ts:21 | UPDATE вместо SELECT на каждый запрос | 🔴 Критический |
| 4 | user.service.ts:8 | Неиспользуемый `import bcrypt` | 🟡 Средний |
| 5 | user.service.ts:57 | `verifyUser()` — мёртвый код | 🟡 Средний |
| 6 | user/types.ts | Cross-module зависимость на Auth домен | 🟡 Средний |
| 7 | jwt.strategy.ts | Нет проверки `isEmailVerified` | 🟢 Низкий |
| 8 | user.controller.ts:56,63 | `@Body()` вместо `@Param()` | 🔴 Критический |
