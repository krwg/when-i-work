# When I work / Когда работаю

[![Live](https://img.shields.io/badge/GitHub%20Pages-live-0A7F6C?style=flat-square)](https://krwg.github.io/when-i-work/)
[![License: Proprietary](https://img.shields.io/badge/License-Proprietary-lightgrey.svg?style=flat-square)](./LICENSE)

Personal shift calendar for **アイダ ミール** — not a public template.

**Live:** https://krwg.github.io/when-i-work/

## Guest view

- Working / Off duty with millisecond countdown
- Month / week / day
- EN / RU · light / dark / system
- Shareable links: `?lang=ru&date=2026-12-01`
- Timezone label: `GMT+3 (Europe/Moscow)`

## Schedule

Stable **2/2**, **21:00 → 09:00** overnight. Calendar day = shift **start**; morning may still be on shift.

Config: [`src/data/schedule.json`](./src/data/schedule.json)

## Develop

```bash
npm install
npm run dev
npm test
npm run build
```

Local Windows note: WDAC may block Vite/Rollup native binaries. **Production build runs in CI** (GitHub Actions). Use `npm run dev` if the local bundler is blocked, or build on CI only.

`vite.config.ts` sets `base: '/when-i-work/'` for project Pages.

## Rights

All rights reserved — see [LICENSE](./LICENSE). Viewing the public schedule is fine; copying this project as a starter/template is not.

## Community health

| File | Purpose |
|------|---------|
| [CODE_OF_CONDUCT.md](.github/CODE_OF_CONDUCT.md) | Conduct |
| [CONTRIBUTING.md](.github/CONTRIBUTING.md) | How to report / discuss |
| [SECURITY.md](.github/SECURITY.md) | Vulnerability reporting |
| [SUPPORT.md](.github/SUPPORT.md) | Where to get help |
| [ISSUE_TEMPLATE](.github/ISSUE_TEMPLATE) | Bug + feature forms |
| [PULL_REQUEST_TEMPLATE.md](.github/PULL_REQUEST_TEMPLATE.md) | PR checklist |

## Release

See [CHANGELOG.md](./CHANGELOG.md). Tags use bracket form in messages, e.g. `[1.0.0]` (git tag name: `1.0.0`).
