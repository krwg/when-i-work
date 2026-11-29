<div align="center">

# When I work

**A personal shift calendar with a live, millisecond-accurate status.**

[**Open the site → krwg.github.io/when-i-work**](https://krwg.github.io/when-i-work/)

[![Live](https://img.shields.io/badge/GitHub%20Pages-live-0A7F6C?style=flat-square)](https://krwg.github.io/when-i-work/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Vite-3178C6?style=flat-square)](./package.json)
[![License: Proprietary](https://img.shields.io/badge/License-Proprietary-lightgrey?style=flat-square)](./LICENSE)

<img src="./docs/screenshot-dark.png" alt="When I work — month view, dark theme" width="820">

[Русская версия](./README.ru.md)

</div>

---

## What it is

A single-purpose site that answers one question: **am I on shift right now, and when does that change?**
Friends, family and colleagues open a link instead of asking.

> Personal project, not a public template. See [Rights](#rights).

## Features

- **Live status** — Working / Off duty with a countdown to the next change, down to the millisecond. While on shift, remaining time fills the status card as a soft animated background.
- **Three views** — month, week, day. Month marks work days with a teal pill under the date (not a full-cell wash).
- **Bilingual** — English and Russian
- **Themes** — light, dark, or follow the system; matching light/dark favicons
- **Seasons** — Auto (Moscow calendar) or Spring / Summer / Autumn / Winter / Off; light accents + marks (not four full themes)
- **Micro-holidays** — a couple of calendar dates with character (Jan 1 tree, Dec 31 spark); registry in [`src/lib/holidays.ts`](./src/lib/holidays.ts)
- **Shareable links** — any state is a URL, e.g. `?lang=ru&date=2026-12-01`
- **Embed** — `?embed=1` for a compact status card (Notion / README iframes)
- **ICS subscription** — live feed at [`/shifts.ics`](https://krwg.github.io/when-i-work/shifts.ics) (Settings → copy link); one-shot download still available
- **PWA** — Add to Home Screen; opens standalone; offline uses the last cached shell + schedule
- **Timezone-explicit** — always labelled `GMT+3 (Europe/Moscow)`

<p align="center">
  <img src="./docs/screenshot-day.png" alt="Day view with live timeline" width="820">
</p>

## The schedule

A stable **2/2** rotation, overnight **21:00 → 09:00**.

Overnight shifts make “which day am I working?” ambiguous, so the rule is explicit:
**a calendar day belongs to the shift that *starts* on it.** The morning after a shift is
therefore still *on duty* until 09:00, even though that calendar day is marked as a day off.

The published window auto-extends to at least **12 months ahead** of today, so `until` in JSON does not need yearly hand edits.

The whole schedule is data, not code: [`src/data/schedule.json`](./src/data/schedule.json).  
CI runs `npm run validate:schedule` (schema rules + 2/2 override checks). Schema: [`schemas/schedule.schema.json`](./schemas/schedule.schema.json). How to add a time override: [CONTRIBUTING](./.github/CONTRIBUTING.md#editing-the-schedule).

## Tech

| Layer | Choice |
| --- | --- |
| UI | React 19 + TypeScript, Vite static output |
| Deploy | GitHub Pages via GitHub Actions |
| Lint / unit | oxlint, Vitest for shift logic (`npm test`) |
| Visual | Playwright snapshots (status + Dec 2026 + Nov/Dec 2027 overrides; desktop 24h + mobile 12h) |
| Offline / PWA | [`manifest.webmanifest`](./public/manifest.webmanifest) + SW shell cache (skips when `prefers-reduced-data`); `.ics` never cached |
| Social / status API | Versioned [`status.json`](https://krwg.github.io/when-i-work/status.json) (docs: [`docs/status-api.md`](./docs/status-api.md)); OG image + snippet |
| Calendar feed | [`public/shifts.ics`](./public/shifts.ics) regenerated on every Pages deploy / 6h cron (`REFRESH-INTERVAL` in-file; Pages owns HTTP cache) |

### Status API (widgets)

```bash
curl -sS https://krwg.github.io/when-i-work/status.json
```

Stable `version` field (currently `1`). Regenerated on deploy / ~6h cron — not a live clock. Full field list and embed example: [docs/status-api.md](./docs/status-api.md).

Architecture notes worth knowing:

- `StatusCard` owns its own high-frequency clock (`useNow`); the rest of the app does not re-render every frame.
- Pattern engine lives in [`src/lib/schedule.ts`](./src/lib/schedule.ts): start dates, overnight spillover, status, ICS.
- URL state (`lang`, `date`, `embed`) is the only “routing”.

## Install (PWA)

- **iPhone / iPad (Safari):** Share → **Add to Home Screen**
- **Android (Chrome):** menu → **Install app** / **Add to Home screen**

Opens without browser chrome (`display: standalone`). First online visit fills the cache; later offline loads show the saved schedule and a small offline note.

## Development

```bash
npm install
npm run dev      # local dev server
npm run validate:schedule  # schedule.json shape + 2/2 overrides
npm test         # shift-logic tests
npm run build    # production build (+ status snippet)
npm run test:e2e # Playwright snapshots (needs browsers)
```

`vite.config.ts` sets `base: '/when-i-work/'` for project Pages, so a local build
served from the site root will look broken. Use `npm run dev` or `vite preview`.

<details>
<summary>Windows: bundler blocked?</summary>

WDAC can block Vite/Rollup native binaries on some Windows setups. The production
build runs in CI (GitHub Actions), so you can rely on that, or use `npm run dev`.

</details>

## Releases

Versioned in [CHANGELOG.md](./CHANGELOG.md). Commit messages use the bracket form
`[1.0.0]`; the git tag itself is `1.0.0`.

## Rights

All rights reserved, see [LICENSE](./LICENSE). Viewing the public schedule is welcome;
copying this project as a starter or template is not.

Reporting a bug or a vulnerability: see [CONTRIBUTING](.github/CONTRIBUTING.md) and
[SECURITY](.github/SECURITY.md).
