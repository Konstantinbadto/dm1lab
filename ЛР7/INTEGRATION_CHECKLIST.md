# Перед сдачей — обязательная интеграция

1. Сверить `src/repositories-types.ts` с доменными типами ЛР6.
2. Реализовать адаптеры `CollectionRepositoryPort`, `ItemRepositoryPort`, `ItemTypeStatusPort` поверх реальных репозиториев/SQL-слоя ЛР6. Не добавлять SQL в сервисы и контроллеры.
3. Проверить, что `ItemRepositoryPort.updateStatus` атомарно обновляет статус и `updated_at`.
4. Уточнить seeded IDs/названия статусов из миграции ЛР5. В текущем коде не предполагаются числовые ID конкретных статусов.
5. Сверить `/api/v1/items/:id/status` и DTO с OpenAPI ЛР2.
6. Добавить `app.use(errorHandler)` после маршрутов.
7. Выполнить `npx vitest run tests/unit`.
8. Выполнить `docker compose up --build -d` и все приёмочные проверки.
9. Только после этого обновить README, сделать commit и tag `1ab7`.
