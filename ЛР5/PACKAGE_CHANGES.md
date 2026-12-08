# Изменения package.json

Не заменяйте существующий package.json целиком. В корне проекта ЛР4 выполните:

```powershell
npm install pg dotenv
npm install -D @types/pg
```

Скрипт миграций не обязателен: для SQL-файлов используется отдельный контейнер `migrate/migrate:v4.18.1`.
