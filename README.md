# wex

Персональный планер на русском языке. Первый этап включает локальный запуск, базу данных, вход владельца и адаптивную оболочку с пустой областью контента.

## Структура проекта

```text
apps/
  web/           Next.js App Router, Tailwind CSS, shadcn/ui, TanStack Query, Zod
  api/           NestJS REST API, class-validator, Prisma, Jest
    prisma/      схема PostgreSQL, миграции и seed
    src/         авторизация, база данных, календарь и обзор дня
e2e/             сценарии Playwright
docker-compose.yml
.env.example
```

## Локальный запуск

Нужны Node.js 22.18+ в ветке 22.x, pnpm 10.28.2 и Docker Compose v2. Команды выполняются из корня проекта.

```bash
cp .env.example .env
openssl rand -hex 32
```

Вставьте сгенерированную строку в `JWT_SECRET` в `.env`. Для новой базы задайте `SEED_OWNER_EMAIL` и `SEED_OWNER_PASSWORD` перед первым запуском seed.

```bash
pnpm install --frozen-lockfile
docker compose up -d --wait postgres
pnpm db:migrate
pnpm db:seed
pnpm dev
```

- [Приложение](http://localhost:3000/)
- [Swagger](http://localhost:3000/api/docs)
- [Проверка доступности API](http://localhost:3000/api/health)

На странице входа используйте почту и пароль владельца. После создания аккаунта поле `SEED_OWNER_PASSWORD` можно очистить. Для запуска Playwright передайте пароль через одноимённую переменную окружения.

При остановке `docker compose stop postgres` данные сохраняются в томе. Для новых миграций используйте `pnpm db:migrate:dev --name имя_миграции`. Команда `pnpm db:migrate` применяет готовые миграции.

## Переменные окружения

| Переменная                                          | Назначение                                                                                               |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Локальная база в Docker Compose. Изменения учётных данных вступают в силу при первой инициализации тома. |
| `POSTGRES_PORT`                                     | Порт PostgreSQL на хосте, по умолчанию `55432`.                                                          |
| `DATABASE_URL`                                      | Подключение Prisma к PostgreSQL. Порт и учётные данные согласуйте с Compose.                             |
| `PORT`                                              | Порт API, по умолчанию `3001`.                                                                           |
| `API_URL`                                           | Адрес API для Next.js, по умолчанию `http://127.0.0.1:3001`.                                             |
| `WEB_ORIGIN`                                        | Точный origin веб-приложения, локально `http://localhost:3000`.                                          |
| `JWT_SECRET`                                        | Случайный ключ подписи сессии от 32 символов.                                                            |
| `SEED_OWNER_EMAIL`, `SEED_OWNER_PASSWORD`           | Email владельца и пароль для первого seed (от 10 до 128 символов).                                       |
| `SEED_DEMO_DATA`                                    | Значение `true` добавляет демонстрационные данные один раз.                                              |

Next.js проксирует `/api` на NestJS. Cookie `istasker_session` устанавливается с `HttpOnly`, `SameSite=Lax` и `Secure` при `WEB_ORIGIN` с HTTPS. При выходе API отзывает сессию в PostgreSQL. Срок сессии составляет семь дней.

## Модель данных и даты

`User` хранит настройки одного владельца, `AuthSession` — действующие сессии. `Goal` связывает этапы `Milestone` и измеримые результаты `KeyResult`, чьи изменения можно сохранять в `KeyResultSnapshot`. Задача `Task` может принадлежать цели и этапу. Задачи с пустой датой составляют входящие. `Habit` поддерживает ежедневное расписание, дни недели и недельную квоту. `HabitLog` уникален по привычке и дате.

`DailyEntry` уникальна на локальную дату, `WeeklyReview` — на понедельник недели. `FocusSession` может быть привязана к задаче. PostgreSQL `DATE` хранит календарные даты, а `TIMESTAMPTZ` — моменты событий. Часовой пояс владельца по умолчанию `Asia/Bishkek`, дни расписания используют ISO-нумерацию от понедельника (`1`) до воскресенья (`7`).

## Проверки

```bash
pnpm lint
pnpm typecheck
pnpm format:check
pnpm build
pnpm test
pnpm exec playwright install chromium --only-shell
pnpm test:e2e
```

Playwright использует уже подготовленный локальный PostgreSQL и владельца из `.env`. Проверяются вход, ошибочный пароль, восстановление сессии после перезагрузки, выход с отзывом токена, мобильная навигация и светлое оформление при тёмной теме устройства. Jest проверяет смену даты в Бишкеке, понедельник на границе года и сутки при переходе на летнее время.

Для проверки в установленном Google Chrome используйте `PLAYWRIGHT_CHANNEL=chrome pnpm test:e2e`.

## Развёртывание Vercel и Railway

1. В Railway подключите репозиторий и добавьте PostgreSQL и сервис API. Для API используйте корень репозитория, команду сборки `pnpm --filter @wex/api build` и команду запуска `pnpm --filter @wex/api start`. Установите `RAILPACK_NODE_VERSION=22` и `RAILPACK_PRUNE_DEPS=false`, чтобы Prisma CLI и `tsx` были доступны на этапе миграции. [Настройки Railway для монорепозиториев](https://docs.railway.com/deployments/monorepo) · [Переменные Railpack](https://railpack.com/languages/node/)
2. В сервисе API задайте `DATABASE_URL` как ссылку на переменную PostgreSQL, например `${{Postgres.DATABASE_URL}}`, `JWT_SECRET`, `WEB_ORIGIN` с постоянным HTTPS-доменом Vercel, `SEED_OWNER_EMAIL`, `SEED_OWNER_PASSWORD` и `SEED_DEMO_DATA=false`. Добавьте pre-deploy команду `pnpm db:migrate && pnpm db:seed`. Для проверки здоровья укажите `/api/health`. Сгенерируйте для API публичный HTTPS-домен. [Pre-deploy команды Railway](https://docs.railway.com/deployments/pre-deploy-command)
3. В Vercel подключите тот же репозиторий, выберите `apps/web` как Root Directory, Next.js как Framework Preset и Node.js 22.x. Установите `API_URL` в HTTPS-адрес API и выполните сборку. Открывайте приложение по домену, указанному в `WEB_ORIGIN`. [Монорепозитории Vercel](https://vercel.com/docs/monorepos) · [Проксирование Next.js](https://nextjs.org/docs/app/api-reference/config/next-config-js/rewrites)

## Дизайн

Интерфейс использует Google Sans из Google Fonts, иконки Lucide и SVG-логотип wex. Латиница и кириллица поставляются с приложением. [Google Sans](https://fonts.google.com/specimen/Google+Sans)

Структура входа, настольной боковой панели и нижней мобильной навигации опирается на экраны Evernote в Mobbin. [Вход](https://mobbin.com/screens/c6d09d56-75a8-4502-adf4-4e1c92a4059e) · [Рабочая область](https://mobbin.com/screens/56017ffd-23a7-4f2c-86db-2b2820b53d75) · [Мобильная навигация](https://mobbin.com/screens/2e3f4be4-470e-4c5f-a9f1-2e086ddc574e)
