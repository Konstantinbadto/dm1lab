# Архитектура Collection Tracker

## Назначение
Collection Tracker — REST API для ведения личных коллекций и предметов внутри них.

## Слои
- HTTP / Express: маршрутизация, JSON, CORS, request ID, access logging.
- Middleware: JWT authentication и RBAC.
- Validation: Zod-схемы входных DTO.
- Application logic: маршруты и правила владения коллекциями/предметами.
- Persistence: PostgreSQL через pg Pool.
- Database: таблицы users, collections, items.

## Схема данных (3NF)
- `users(id, email, password_hash, role, created_at)`: email уникален; пароль хранится только как bcrypt hash.
- `collections(id, owner_id, name, description, created_at, updated_at)`: owner_id ссылается на users.id.
- `items(id, collection_id, name, item_type, status, created_at)`: collection_id ссылается на collections.id.
Каждый атрибут зависит от ключа своей таблицы; данные пользователя не дублируются в коллекциях, а данные коллекции — в предметах. Связи реализованы внешними ключами.

## Безопасность
JWT HS256; claims `sub`, `role`, `iat`, `exp`; secret читается из JWT_SECRET. Роли: user и admin. Пользователь управляет только собственными коллекциями и предметами в них; admin имеет расширенный доступ. Пароли, токены и заголовки Authorization не записываются в access log.

## Наблюдаемость
`GET /api/v1/health` выполняет `SELECT 1`. Access log — одна JSON-запись на запрос с requestId, method, path, status, latency_ms, userId.
