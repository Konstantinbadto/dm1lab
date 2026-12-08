# Collection Tracker — итоговый сквозной проект (ЛР №1–10)

## 1. Назначение и предметная область
Collection Tracker — защищённый REST API для создания личных коллекций (например, книг, игр, моделей) и учёта предметов внутри коллекций.

## 2. Технологии
Node.js 22, TypeScript, Express 4, PostgreSQL 16, pg, bcryptjs, jsonwebtoken (HS256), Zod, Vitest, Supertest, Docker Compose.

## 3. Архитектура и схема БД
Архитектура и связи таблиц в третьей нормальной форме описаны в [ARCHITECTURE.md](ARCHITECTURE.md). Таблицы: `users`, `collections`, `items`. SQL-схема автоматически применяется при первом старте PostgreSQL из `db/schema.sql`.

## 4. Роли и доступ
- `user`: регистрация/вход; список собственных коллекций; создание, чтение, изменение и удаление собственных коллекций; добавление предметов в свои коллекции и изменение статуса предмета.
- `admin`: все действия user, просмотр всех коллекций/предметов, доступ к административным маршрутам и изменение ролей.
- Публичные маршруты: `GET /api/v1/health`, `POST /api/v1/auth/register`, `POST /api/v1/auth/login`.
- Остальные маршруты требуют `Authorization: Bearer <JWT>`.

## 5. Основные эндпоинты
| Метод | Путь | Назначение | Доступ |
|---|---|---|---|
| GET | `/api/v1/health` | Проверка API и PostgreSQL (`SELECT 1`) | Публичный |
| POST | `/api/v1/auth/register` | Регистрация | Публичный |
| POST | `/api/v1/auth/login` | Вход, выдача JWT | Публичный |
| GET/POST | `/api/v1/collections` | Список / создание коллекций | JWT |
| GET/PUT/DELETE | `/api/v1/collections/:id` | Карточка / изменение / удаление | Владелец или admin |
| GET/POST | `/api/v1/items` | Список / создание предметов | JWT, владелец коллекции или admin |
| PATCH | `/api/v1/items/:id/status` | Изменение статуса предмета | Владелец коллекции или admin |
| GET | `/api/v1/admin/users` | Список пользователей | Только admin |
| PATCH | `/api/v1/admin/users/:id/role` | Назначение роли | Только admin |

## 6. Переменные окружения
Скопируйте `.env.example` в `.env` и задайте собственный JWT_SECRET.

| Переменная | Назначение | Значение по умолчанию |
|---|---|---|
| PORT | Порт API | 3000 |
| DATABASE_URL | Строка подключения PostgreSQL | локальная БД collection_tracker |
| JWT_SECRET | Секрет подписи JWT, не менее 32 символов | Обязателен |
| JWT_TTL | Время жизни токена, секунды | 3600 |
| BCRYPT_ROUNDS | Стоимость bcrypt | 12 |
| ADMIN_EMAIL | Email начального администратора | admin@example.com |
| ADMIN_PASSWORD | Пароль начального администратора | задаётся пользователем |

`.env` не добавляется в Git. Не используйте приведённые демонстрационные пароли в реальной среде.

## 7. Запуск с нуля через Docker Compose
```bash
cp .env.example .env
# Изменить JWT_SECRET и ADMIN_PASSWORD
docker compose down -v
docker compose up --build -d
docker compose ps
curl -i http://localhost:3000/api/v1/health
```
PostgreSQL применяет `db/schema.sql` при создании пустого тома. API запускается после статуса `healthy` БД. Контейнер API также имеет healthcheck, который обращается к диагностическому `/health`.

Создание администратора:
```bash
docker compose exec api node dist/src/seedAdmin.js
```
Логи:
```bash
docker compose logs --tail=50 api
```

## 8. Запуск тестов
Для запуска тестов локально установите Node.js 22 и PostgreSQL, создайте БД `collection_tracker`, задайте `DATABASE_URL` в окружении и выполните:
```bash
npm install
npm test
```
Одна команда запускает unit-тесты бизнес-правил и HTTP-интеграционные/E2E тесты. Тестовая БД очищается тестами, не используйте рабочую БД.

## 9. Примеры запросов
Регистрация:
```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"email":"student@example.com","password":"StrongPass123"}'
```
Вход:
```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"student@example.com","password":"StrongPass123"}'
```
Создание коллекции (подставить accessToken из ответа login):
```bash
curl -X POST http://localhost:3000/api/v1/collections \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <accessToken>' \
  -d '{"name":"Моя коллекция","description":"Пример"}'
```

## 10. Наблюдаемость и ошибки
`GET /api/v1/health` возвращает `200 {"status":"UP","db":"UP"}` при доступной БД и `503 {"status":"DOWN","db":"DOWN"}` при ошибке `SELECT 1`. Каждый запрос логируется JSON-полями `requestId`, `method`, `path`, `status`, `latency_ms`, `userId`. Тела запросов, пароли и Authorization не логируются. Ошибки имеют единый формат `error.code`, `error.message`, `requestId`.

## 11. OpenAPI
Спецификация находится в `openapi.yaml`; содержит JWT bearerAuth, эндпоинты и основные ответы. Её можно открыть в Swagger Editor.
