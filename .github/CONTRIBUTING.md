# Contributing

This repository is a **personal** work calendar ([LICENSE](../LICENSE)). It is not an open template for reuse.

## Before you open anything

1. Check [open issues](https://github.com/krwg/when-i-work/issues)
2. Use the issue templates (bug / feature)
3. Keep the scope about **this** public schedule site — not general requests for forks or white-label copies

## Bug reports

Use **Bug report**. Include:

- URL and device / browser
- Steps to reproduce
- Expected vs actual
- Screenshots if the calendar UI is wrong

## Feature ideas

Use **Feature request**. Explain the guest-facing value in one short paragraph.

## Pull requests

PRs are optional and reviewed case-by-case. Prefer discussing in an issue first.

```bash
npm install
npm run validate:schedule
npm test
npm run build   # may require CI on Windows if WDAC blocks native bundlers
```

Do not commit secrets. Do not expand `schedule.json` with personal contact data.

## Editing the schedule

Source of truth: [`src/data/schedule.json`](../src/data/schedule.json) (keep [`data/schedule.json`](../data/schedule.json) in sync — CI fails if they differ).

JSON Schema: [`schemas/schedule.schema.json`](../schemas/schedule.schema.json).

### Add a time override

Night shifts default to `pattern.start` / `pattern.end` (usually `21:00` → `09:00`). When a start day differs:

1. Confirm the date is a **work-start** day under the 2/2 pattern (`anchorDate`, `workDays`, `offDays`). Overrides on off days fail validation.
2. Add one entry under `timeOverrides`:

```json
"2027-11-30": { "start": "19:30", "end": "07:30" }
```

3. Do **not** add overrides that merely repeat the default times.
4. Run `npm run validate:schedule` (and keep both JSON copies identical).

## Code of conduct

See [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md).
