# ЛР 9 — Collection Tracker: JWT, RBAC и Ownership

## Стек
Node.js, TypeScript, Express, PostgreSQL, bcryptjs, jsonwebtoken, Zod, Vitest, Supertest, Docker Compose.

## Роли и матрица доступа
- `user`: регистрация/вход; просмотр списка собственных коллекций; создание коллекций; чтение, изменение и удаление только собственных коллекций; добавление предметов в свои коллекции и изменение их статуса.
- `admin`: все действия `user`, просмотр всех коллекций и предметов, доступ к административным маршрутам `/api/v1/admin/users`, изменение ролей.
- Неаутентифицированный клиент: только `/api/v1/health`, `/api/v1/auth/register`, `/api/v1/auth/login`.

## Запуск
1. Скопировать `.env.example` в `.env`.
2. Заменить `JWT_SECRET` случайной строкой не короче 32 символов, задать `ADMIN_PASSWORD`.
3. Выполнить `docker compose up --build -d`.
4. Для создания/назначения администратора: `docker compose exec api node dist/src/seedAdmin.js`.
5. API: `http://localhost:3000`; проверка `GET /api/v1/health`.

Локальный запуск без Docker: `npm install`, запустить PostgreSQL, `npm run dev`.

## Проверка
`npm test` — HTTP-интеграционные тесты (для них должна быть доступна тестовая PostgreSQL БД из `DATABASE_URL`).

## Пример
```bash
curl -X GET http://localhost:3000/api/v1/collections \\
  -H "Authorization: Bearer <JWT>"
```

## Безопасность
Пароли хранятся только как bcrypt-хэши; JWT подписывается HS256, содержит `sub` (userId), `role`, `iat`, `exp`; секрет и TTL читаются из окружения. Ошибки возвращаются в едином формате `{ "error": { "code": "...", "message": "...", "requestId": "..." } }`.
