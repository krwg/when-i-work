# When I work / Когда работаю

[![Live](https://img.shields.io/badge/GitHub%20Pages-live-2F9E8B?style=flat-square)](https://krwg.github.io/when-i-work/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](./LICENSE)

Public shift calendar for **アイダ ミール**.

**Live:** https://krwg.github.io/when-i-work/

Share the link when people ask whether you are on shift.

## What you see

- **Working / Off duty** with a countdown to shift end or next start (down to milliseconds)
- Month / week / day views
- English & Russian (auto from browser language)
- Light / dark / system theme
- Timezone label: `GMT+3 (Europe/Moscow)`

## Schedule rules

Stable **2/2** nights: **21:00 → 09:00** (overnight).

| Concept | Meaning |
|--------|---------|
| Calendar work day | Day the shift **starts** (21:00) |
| Morning after | Same shift continues until **09:00** (even if the calendar day looks like a day off) |
| Anchor | `2026-12-01` is a start day; the cycle is projected **backward and forward** |

Config: [`data/schedule.json`](./data/schedule.json)

```json
{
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

No tentative shifts — only work or off.

## Stack

Static HTML / CSS / JS. No build step. Hosted on GitHub Pages from `main` `/`.

## Local preview

```powershell
cd F:\kogda
npx --yes serve .
```

Or any static file server at the repo root (needed because the app `fetch`es JSON).

## Edit & deploy

1. Change `data/schedule.json` (name, range, pattern).
2. Push to `main`.
3. Pages rebuilds automatically: https://krwg.github.io/when-i-work/

## Privacy

This is a **public** availability page. Do not put phone numbers, addresses, employer-internal IDs, or secrets in `schedule.json`.

## License

MIT — see [LICENSE](./LICENSE).
