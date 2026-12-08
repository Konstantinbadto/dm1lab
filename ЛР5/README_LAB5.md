# ЛР5 — PostgreSQL, SQL migrations и Docker Compose

Проект: Collection Tracker. Схема БД соответствует восьми сущностям ERD из ЛР1:
`users`, `profiles`, `collections`, `item_types`, `item_statuses`, `items`,
`attribute_definitions`, `item_attribute_values`.

## Подготовка

1. Скопировать `.env.example` в `.env`.
2. В `.env` заменить `DB_PASSWORD` на собственный пароль (латинские буквы и цифры для совместимости с URL мигратора).
3. Убедиться, что `.env` находится в `.gitignore`.
4. Скопировать новые файлы в корень проекта ЛР4, не удаляя существующие `src/app.ts`,
   `src/server.ts`, `Dockerfile`, `package.json` и `tsconfig.json`.
5. Добавить зависимости: `npm install pg dotenv`, `npm install -D @types/pg`.
6. В существующий `src/app.ts` подключить маршрут health, а в `src/server.ts`
   вызвать `connectWithRetry()` до запуска HTTP-сервера и закрывать pool при завершении.

## Встраивание в Express

В `src/app.ts` подключить `getHealth`:
```ts
import { getHealth } from "./controllers/health.controller";
app.get("/api/v1/health", getHealth);
```
Если в приложении уже есть health router, замените его обработчик на `getHealth`,
не создавая второй маршрут с тем же URL.

В `src/server.ts` до `app.listen(...)`:
```ts
import { connectWithRetry, pool } from "./database/pool";

async function start() {
  await connectWithRetry();
  const server = app.listen(Number(process.env.HTTP_PORT ?? 8080));
  const shutdown = () => {
    server.close(() => {
      void pool.end().finally(() => process.exit(0));
    });
  };
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
}
void start().catch((error) => {
  console.error("[STARTUP]", error instanceof Error ? error.message : error);
  process.exit(1);
});
```
Сохраните ваши существующие импорты `app` и остальную логику сервера.

## Запуск

```powershell
Copy-Item .env.example .env
# Отредактировать .env и установить свой DB_PASSWORD
npm install pg dotenv
npm install -D @types/pg
docker compose up --build -d
docker compose ps -a
docker compose logs migrate
docker compose logs app
```

Проверка:
```powershell
curl.exe -i http://localhost:8080/api/v1/health
docker compose exec db psql -U collection_app -d collection_tracker -c "\dt"
docker compose exec db psql -U collection_app -d collection_tracker -c "SELECT version, dirty FROM schema_migrations;"
```

Проверка ограничений:
```powershell
docker compose exec db psql -U collection_app -d collection_tracker -c "INSERT INTO users(username,email,password_hash) VALUES ('demo_user','demo@example.com','hash');"
docker compose exec db psql -U collection_app -d collection_tracker -c "INSERT INTO users(username,email,password_hash) VALUES ('demo_user','other@example.com','hash');"
```
Вторая команда должна завершиться ошибкой UNIQUE.

Проверка сохранности данных:
```powershell
docker compose down
docker compose up -d
docker compose exec db psql -U collection_app -d collection_tracker -c "SELECT username FROM users;"
```
Запись `demo_user` должна сохраниться. Не использовать `docker compose down -v`, если требуется сохранить данные.

Откат и повторное применение:
```powershell
docker compose run --rm migrate -path=/migrations -database "postgres://collection_app:ВАШ_ПАРОЛЬ@db:5432/collection_tracker?sslmode=disable" down 1
docker compose run --rm migrate -path=/migrations -database "postgres://collection_app:ВАШ_ПАРОЛЬ@db:5432/collection_tracker?sslmode=disable" up
```
После `down 1` таблицы приложения удаляются, остаётся служебная таблица мигратора.
После `up` схема создаётся снова. Откат удаляет данные таблиц — выполнять на учебной БД.

## Примечание о health endpoint

В предыдущих лабораторных маршрут был `/api/v1/health`; сохраняем его без изменения API-контракта.
Контроллер возвращает 200, если `SELECT 1` успешно, и 503, если БД недоступна.
