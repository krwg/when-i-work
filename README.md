# When I work / Когда работаю

[![Live](https://img.shields.io/badge/GitHub%20Pages-live-2F9E8B?style=flat-square)](https://krwg.github.io/when-i-work/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](./LICENSE)

Public shift calendar for **アイダ ミール**.

**Live:** https://krwg.github.io/when-i-work/

Avatar is loaded automatically from GitHub (`profile.github` → `https://github.com/<login>.png`).

## Features

- **Working / Off duty** with millisecond countdown
- Month / week / day views
- EN / RU (auto language) · light / dark / system theme
- Overnight 2/2 logic (calendar day = shift **start**; morning can still be on shift)
- Keyboard: `T` today · `←` `→` navigate · `1` `2` `3` views
- React + TypeScript + Vite · GitHub Pages via Actions

## Schedule

Stable **2/2**, **21:00 → 09:00** (GMT+3 / Europe/Moscow).

Config: [`src/data/schedule.json`](./src/data/schedule.json) (mirror in `data/` for convenience).

```json
{
  "profile": { "github": "krwg", "name": "アイダ ミール" },
  "pattern": {
    "anchorDate": "2026-12-01",
    "workDays": 2,
    "offDays": 2,
    "start": "21:00",
    "end": "09:00",
    "from": "2026-11-01",
    "until": "2027-12-01"
  }
}
```

## Develop

```bash
npm install
npm run dev
npm run build
npm run preview
```

`vite.config.ts` sets `base: '/when-i-work/'` for project Pages.

## Deploy

Push to `main` → workflow **Deploy GitHub Pages** builds `dist` and publishes.

Repo Settings → Pages → Source: **GitHub Actions**.

## Privacy

Public page only. No phones, addresses, or employer secrets in JSON.

## License

MIT — [LICENSE](./LICENSE).
