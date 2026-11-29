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
npm test
npm run build   # may require CI on Windows if WDAC blocks native bundlers
```

Do not commit secrets. Do not expand `schedule.json` with personal contact data.

## Code of conduct

See [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md).
