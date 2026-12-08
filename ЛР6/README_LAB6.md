# ЛР6 — Repository для Collection Tracker

Реализация на Node.js + TypeScript + `pg` для PostgreSQL. Добавляется в существующий проект ЛР5.

## 1. Установка зависимостей

```powershell
npm install pg
npm install -D vitest @types/pg
```

В `package.json` добавьте скрипты, сохранив существующие:

```json
{
  "scripts": {
    "test:integration": "vitest run --config vitest.config.ts"
  }
}
```

## 2. Скопировать файлы

Скопируйте содержимое `src/domain`, `src/repositories` и `tests/integration` в соответствующие каталоги вашего проекта. Если папки уже существуют — объедините их, не удаляйте файлы ЛР5.

## 3. Подключение пула

Используйте существующий пул из ЛР5. Например:

```ts
import { Pool } from "pg";
import { PostgresUserRepository, PostgresCollectionRepository, PostgresItemRepository } from "./repositories/postgres";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
export const userRepository = new PostgresUserRepository(pool);
export const collectionRepository = new PostgresCollectionRepository(pool);
export const itemRepository = new PostgresItemRepository(pool);
```

Если в ЛР5 пул уже экспортируется из `src/database/pool.ts`, импортируйте его, а второй `Pool` не создавайте.

Репозитории принимают `Queryable`, поэтому одинаково работают с `Pool` и `PoolClient` (например, внутри транзакции).

## 4. Тестовая база

Не запускайте интеграционные тесты на рабочей базе. Поднимите сервисы ЛР5:

```powershell
docker compose up -d db
docker compose ps
```

Создайте отдельную БД (имена пользователя и базы возьмите из своего `.env`):

```powershell
docker compose exec db psql -U collection_app -d collection_tracker -c "CREATE DATABASE collection_tracker_test;"
```

Примените к ней миграцию тем же мигратором, который используется в ЛР5. Если сервис `migrate` в compose настроен на основную БД, используйте одноразовый контейнер с отдельным URL либо выполните SQL миграции в тестовой БД.

Создайте `.env.test` (не коммитьте его) или задайте переменную в PowerShell:

```powershell
$env:TEST_DATABASE_URL="postgres://collection_app:ВАШ_ПАРОЛЬ@localhost:5432/collection_tracker_test"
```

Запуск:

```powershell
npm run test:integration
```

## 5. Что проверяют тесты

1. Create/GetByID и заполнение `id`, `created_at` базой.
2. ErrNotFound при поиске отсутствующего пользователя.
3. ErrAlreadyExists при повторном email.
4. Защиту GetByEmail от SQL-инъекции.
5. Ограничение количества строк в List.
6. Create/Update/Delete коллекции.
7. Create/Delete предмета.

## 6. Важные детали реализации

- Все пользовательские значения передаются отдельным массивом параметров `$1`, `$2` и т.д.
- В SELECT перечислены столбцы явно, `SELECT *` не используется.
- List использует `ORDER BY created_at DESC, id ASC`, `LIMIT` не превышает 100.
- SQLSTATE `23505` преобразуется в ErrAlreadyExists; `23503` — ErrConflict; `23514`, `22P02`, `22001`, `23502` — ErrInvalidInput.
- `passwordHash` существует во внутренней доменной модели и не должен включаться в DTO/JSON-ответ. Для HTTP используйте отдельный объект ответа без этого поля.
- `Update` и `Delete` проверяют `rowCount`; отсутствие записи означает ErrNotFound.
- Внешние ключи сохраняют поведение миграции ЛР5: например, удаление пользователя может каскадно удалить коллекции, а удаление коллекции — предметы.

## 7. Ограничения комплекта

Это добавляемый модуль DAL, а не замена всего проекта. Он не перезаписывает `package.json`, `Dockerfile`, `docker-compose.yml`, `server.ts` или миграции ЛР5. В проекте должны быть таблицы и поля из миграции ЛР5. Если ваши имена переменных окружения или экспорт пула отличаются, адаптируйте только подключение в README.
