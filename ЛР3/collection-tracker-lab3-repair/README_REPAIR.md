# Восстановление программной части ЛР3

Этот архив содержит недостающие файлы backend-проекта. Распакуйте его **непосредственно в папку ЛР3**, где уже лежат `ARCHITECTURE.md`, `LAB3_REPORT.md` и `openapi.yaml`. Существующие документы не удаляйте.

## Требования
- Node.js 20 или новее
- npm

Проверить версии:
```powershell
node -v
npm -v
```

## Установка и запуск
В PowerShell, находясь в папке ЛР3:
```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

Откройте:
http://localhost:8080/api/v1/health

Ожидаемый ответ — JSON со `status: "ok"`, именем приложения, версией, окружением и временем работы процесса.

## Проверка сборки
Остановите dev-сервер сочетанием Ctrl+C, затем выполните:
```powershell
npm run typecheck
npm run build
npm start
```

## Структура
- `src/config` — конфигурация и переменные окружения
- `src/routes` — маршрутизация HTTP-запросов
- `src/controllers` — обработка HTTP-запросов и ответов
- `src/services` — бизнес-логика
- `src/repositories` — слой получения данных

В этой лабораторной репозиторий HealthRepository демонстрационный: он возвращает сведения о состоянии процесса. Подключение PostgreSQL здесь не заявлено.
