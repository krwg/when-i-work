<div align="center">

# When I work

**Личный календарь смен с живым статусом «работаю / свободен».**

[**Открыть сайт → krwg.github.io/when-i-work**](https://krwg.github.io/when-i-work/)

[![Live](https://img.shields.io/badge/GitHub%20Pages-live-0A7F6C?style=flat-square)](https://krwg.github.io/when-i-work/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Vite-3178C6?style=flat-square)](./package.json)
[![License: Proprietary](https://img.shields.io/badge/License-Proprietary-lightgrey?style=flat-square)](./LICENSE)

<img src="./docs/screenshot-dark.png" alt="When I work — вид месяца, тёмная тема" width="820">

[English README](./README.md)

</div>

---

## Что это

Сайт с одной задачей: **сейчас смена или нет, и когда это изменится?**
Друзьям, семье и коллегам проще открыть ссылку, чем спрашивать в чате.

> Личный проект, не публичный шаблон. См. [Права](#права).

## Возможности

- **Живой статус** — «Работаю» / «Не работаю» и обратный отсчёт до миллисекунд. На смене оставшееся время мягко заливает карточку фоном.
- **Три вида** — месяц, неделя, день. В месяце смена отмечена teal-pill под датой.
- **Два языка** — английский и русский
- **Темы** — светлая, тёмная или как в системе; отдельные favicon под light/dark
- **Сезоны** — Авто (календарь Москвы) или Весна / Лето / Осень / Зима / Выкл; лёгкие акценты и метки
- **Микро-праздники** — пара дат с характером (1 янв. ёлка, 31 дек. искра); реестр в [`src/lib/holidays.ts`](./src/lib/holidays.ts)
- **Ссылки с состоянием** — например `?lang=ru&date=2026-12-01`
- **Embed** — `?embed=1` для компактной карточки в Notion / README
- **Подписка ICS** — живой фид [`/shifts.ics`](https://krwg.github.io/when-i-work/shifts.ics) (Настройки → скопировать ссылку); разовая выгрузка тоже есть
- **PWA** — «На экран Домой»; без браузерного хрома; оффлайн — последний кэш оболочки и графика
- **Часовой пояс** — всегда `GMT+3 (Europe/Moscow)`

<p align="center">
  <img src="./docs/screenshot-day.png" alt="Вид дня с живой шкалой" width="820">
</p>

## График

Стабильный **2/2**, ночная смена **21:00 → 09:00**.

Правило дня: **календарный день принадлежит смене, которая на нём начинается.**
Утро после смены до 09:00 всё ещё «на линии», даже если день в сетке выходной.

Окно публикации само удлиняется минимум на **12 месяцев вперёд** от сегодняшнего дня.

Данные, не код: [`src/data/schedule.json`](./src/data/schedule.json).  
CI: `npm run validate:schedule` (схема + проверки 2/2). Схема: [`schemas/schedule.schema.json`](./schemas/schedule.schema.json). Как добавить override: [CONTRIBUTING](./.github/CONTRIBUTING.md#editing-the-schedule).

## Техника

| Слой | Выбор |
| --- | --- |
| UI | React 19 + TypeScript, статика Vite |
| Деплой | GitHub Pages через Actions |
| Линт / unit | oxlint, Vitest (`npm test`) |
| Visual | Playwright-снимки (статус + сетка декабря) |
| Offline / PWA | [`manifest.webmanifest`](./public/manifest.webmanifest) + SW (не ставится при `prefers-reduced-data`); `.ics` не кэшируется |
| Social / status API | Версионированный [`status.json`](https://krwg.github.io/when-i-work/status.json) (дока: [`docs/status-api.md`](./docs/status-api.md)); OG |
| Календарь | [`public/shifts.ics`](./public/shifts.ics) на каждый деплой / cron ~6ч (`REFRESH-INTERVAL` в файле; HTTP-кэш задаёт Pages) |

### Status API (виджеты)

```bash
curl -sS https://krwg.github.io/when-i-work/status.json
```

Поле `version` (сейчас `1`) — контракт для ботов/Discord/Telegram. Обновляется на деплое / cron ~6ч, это не живой таймер. Поля и iframe: [docs/status-api.md](./docs/status-api.md).

- `StatusCard` крутит свой таймер (`useNow`), остальной UI не дёргается каждый кадр.
- Движок смен: [`src/lib/schedule.ts`](./src/lib/schedule.ts).
- «Роутинг» — только query: `lang`, `date`, `embed`.

## Установка (PWA)

- **iPhone / iPad (Safari):** Поделиться → **На экран «Домой»**
- **Android (Chrome):** меню → **Установить приложение** / **Добавить на главный экран**

Открывается без хрома браузера (`display: standalone`). Первый онлайн-визит наполняет кэш; оффлайн потом показывает сохранённый график и пометку в сайдбаре.

## Разработка

```bash
npm install
npm run dev
npm run validate:schedule
npm test
npm run build
npm run test:e2e
```



`base: '/when-i-work/'` в Vite — для project Pages. Локально смотри через `npm run dev` или `vite preview`.

<details>
<summary>Windows: бандлер заблокирован?</summary>

WDAC иногда режет нативные бинарники Vite/Rollup. Прод-сборка идёт в CI — можно опираться на неё или работать через `npm run dev`.

</details>

## Релизы

История в [CHANGELOG.md](./CHANGELOG.md). В коммитах формат `[1.0.0]`, тег — `1.0.0`.

## Права

Все права защищены, см. [LICENSE](./LICENSE). Смотреть публичный график можно;
копировать проект как стартер или шаблон — нет.

Баг или уязвимость: [CONTRIBUTING](.github/CONTRIBUTING.md) и [SECURITY](.github/SECURITY.md).
