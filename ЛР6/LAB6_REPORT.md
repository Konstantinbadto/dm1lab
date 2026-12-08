# ОТЧЁТ ПО ЛАБОРАТОРНОЙ РАБОТЕ № 6

**Дисциплина:** Разработка серверных приложений  
**Тема:** Реализация слоя доступа к данным (паттерн Repository)  
**Проект:** «Трекер личных коллекций» (Collection Tracker)

## 1. Цель работы

Освоить паттерн Repository, изолировать SQL-запросы от бизнес-логики, реализовать безопасные CRUD-операции с PostgreSQL, преобразование ошибок СУБД в доменные ошибки и интеграционное тестирование.

## 2. Используемые технологии

Node.js, TypeScript, PostgreSQL, драйвер `pg`, Vitest, Docker Compose.

## 3. Выполнение работы

### 3.1. Доменные модели и ошибки

Созданы модели User, Collection и Item. Поле `passwordHash` не должно включаться в публичные JSON-ответы; для HTTP-ответов используется DTO без хеша пароля.

Объявлены доменные ошибки: `ErrNotFound`, `ErrAlreadyExists`, `ErrConflict`, `ErrInvalidInput`.

### 3.2. Интерфейсы репозиториев

Интерфейсы `UserRepository`, `CollectionRepository` и `ItemRepository` отделены от реализаций PostgreSQL. Для пользователя предусмотрен `getByEmail`, для коллекции — `update`.

### 3.3. Реализация PostgreSQL

Реализованы `PostgresUserRepository`, `PostgresCollectionRepository` и `PostgresItemRepository`. Все значения передаются через параметры `$1`, `$2` и т.д. Запросы используют явные списки столбцов. Для списков применяется стабильная сортировка `created_at DESC, id ASC` и ограничение `LIMIT` до 100 записей.

### 3.4. Преобразование ошибок

| Ошибка PostgreSQL | Доменная ошибка | HTTP-статус на уровне обработчика |
|---|---|---:|
| Нет строки / `rowCount = 0` | `ErrNotFound` | 404 |
| SQLSTATE `23505` | `ErrAlreadyExists` | 409 |
| SQLSTATE `23503` | `ErrConflict` | 409 |
| SQLSTATE `23514`, `22P02`, `22001`, `23502` | `ErrInvalidInput` | 400 |
| Остальные ошибки | исходная ошибка БД | 500 |

HTTP-статусы не формируются репозиторием: это обязанность HTTP-слоя.

### 3.5. Интеграционные тесты

Подготовлены тесты для реальной PostgreSQL: создание и чтение пользователя, поиск отсутствующей записи, дублирование email, попытка SQL-инъекции, ограничение List, обновление и удаление коллекции, создание и удаление предмета.

**Результаты запуска:** сюда необходимо вставить фактический скриншот успешного выполнения `npm run test:integration`. До запуска тестов результат не считается подтверждённым.

## 4. Листинг интерфейса репозитория

```ts
export interface UserRepository {
  create(input: CreateUserInput): Promise<User>;
  getById(id: string): Promise<User>;
  getByEmail(email: string): Promise<User>;
  list(limit: number, offset: number): Promise<User[]>;
  delete(id: string): Promise<void>;
}
```

## 5. Пример параметризованного запроса

```ts
const result = await db.query(
  `SELECT id, username, email, password_hash AS "passwordHash", created_at AS "createdAt"
   FROM users WHERE email = $1`,
  [email]
);
```

Значение email передаётся отдельно от текста SQL, поэтому не может изменить структуру запроса.

## 6. Вывод

В ходе работы выделен отдельный слой доступа к данным для трёх ключевых сущностей Collection Tracker. Интерфейсы репозиториев отделены от PostgreSQL-реализаций. CRUD-операции используют параметризованные запросы, пагинация имеет устойчивую сортировку и ограничение размера, ошибки СУБД преобразуются в доменные ошибки. Подготовлены интеграционные тесты для проверки основных сценариев работы DAL.
