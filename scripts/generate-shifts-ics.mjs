/**
 * Build-time ICS feed for calendar subscription:
 * https://krwg.github.io/when-i-work/shifts.ics
 *
 * Regenerated on every Pages deploy (incl. 6h cron). GitHub Pages does not
 * allow custom Cache-Control; clients should honour REFRESH-INTERVAL in the file.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const cfg = JSON.parse(readFileSync(join(root, 'src/data/schedule.json'), 'utf8'))

const tz = cfg.profile.timezone
const now = Date.now()
const p = cfg.pattern
const cycle = p.workDays + p.offDays
const overrides = cfg.timeOverrides ?? {}

function pad(n, w = 2) {
  return String(n).padStart(w, '0')
}

function wallDate(ms) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(ms))
  const get = (t) => parts.find((x) => x.type === t)?.value ?? '0'
  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    hour: Number(get('hour')),
    minute: Number(get('minute')),
  }
}

function daysBetween(a, b) {
  const [ay, am, ad] = a.split('-').map(Number)
  const [by, bm, bd] = b.split('-').map(Number)
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86400000)
}

function isWorkStart(ymd) {
  const idx = daysBetween(p.anchorDate, ymd)
  const phase = ((idx % cycle) + cycle) % cycle
  return phase < p.workDays
}

function zonedUtc(ymd, hm) {
  const [year, month, day] = ymd.split('-').map(Number)
  const [hour, minute] = hm.split(':').map(Number)
  let guess = Date.UTC(year, month - 1, day, hour, minute, 0)
  for (let i = 0; i < 4; i += 1) {
    const wall = wallDate(guess)
    const [wy, wm, wd] = wall.date.split('-').map(Number)
    const want = Date.UTC(year, month - 1, day, hour, minute)
    const got = Date.UTC(wy, wm - 1, wd, wall.hour, wall.minute)
    guess += want - got
  }
  return guess
}

function addDays(ymd, delta) {
  const [y, m, d] = ymd.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d + delta))
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`
}

function ymdFromUtcParts(y, m, d) {
  return `${y}-${pad(m)}-${pad(d)}`
}

function effectiveUntil() {
  const today = wallDate(now).date
  const [y, m, d] = today.split('-').map(Number)
  const horizon = new Date(Date.UTC(y, m - 1 + 12, d))
  const auto = ymdFromUtcParts(horizon.getUTCFullYear(), horizon.getUTCMonth() + 1, horizon.getUTCDate())
  return auto > p.until ? auto : p.until
}

function toIcsUtc(ms) {
  const d = new Date(ms)
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`
}

function escapeIcs(value) {
  return value.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n')
}

function shiftTimes(ymd) {
  const o = overrides[ymd]
  return { start: o?.start ?? p.start, end: o?.end ?? p.end }
}

const until = effectiveUntil()
const shifts = []
let cur = p.from
while (cur < until) {
  if (isWorkStart(cur)) {
    const { start, end } = shiftTimes(cur)
    shifts.push({
      date: cur,
      start,
      end,
      startMs: zonedUtc(cur, start),
      endMs: zonedUtc(addDays(cur, 1), end),
    })
  }
  cur = addDays(cur, 1)
}

const stamp = toIcsUtc(now)
const name = escapeIcs(cfg.profile.name)
const lines = [
  'BEGIN:VCALENDAR',
  'VERSION:2.0',
  'PRODID:-//when-i-work//EN',
  'CALSCALE:GREGORIAN',
  'METHOD:PUBLISH',
  'X-WR-CALNAME:When I work',
  `X-WR-TIMEZONE:${tz}`,
  'X-PUBLISHED-TTL:PT6H',
  'REFRESH-INTERVAL;VALUE=DURATION:PT6H',
]
for (const s of shifts) {
  lines.push(
    'BEGIN:VEVENT',
    `UID:${s.date}@when-i-work`,
    `DTSTAMP:${stamp}`,
    `LAST-MODIFIED:${stamp}`,
    `DTSTART:${toIcsUtc(s.startMs)}`,
    `DTEND:${toIcsUtc(s.endMs)}`,
    `SUMMARY:${name} · ${s.start}–${s.end}`,
    `DESCRIPTION:${escapeIcs(`${s.start} to ${s.end} (${tz})`)}`,
    'TRANSP:OPAQUE',
    'END:VEVENT',
  )
}
lines.push('END:VCALENDAR')
const body = `${lines.join('\r\n')}\r\n`

const outDir = join(root, 'public')
mkdirSync(outDir, { recursive: true })
const outPath = join(outDir, 'shifts.ics')
writeFileSync(outPath, body)
const etag = createHash('sha256').update(body).digest('hex').slice(0, 16)
writeFileSync(
  join(outDir, 'shifts.ics.meta.json'),
  `${JSON.stringify(
    {
      generatedAt: new Date(now).toISOString(),
      eventCount: shifts.length,
      from: p.from,
      until,
      etag: `"${etag}"`,
      url: 'https://krwg.github.io/when-i-work/shifts.ics',
      note: 'GitHub Pages sets Cache-Control; file regenerates on deploy/cron (~6h). Prefer REFRESH-INTERVAL in the ICS.',
    },
    null,
    2,
  )}\n`,
)
console.log(`Wrote public/shifts.ics (${shifts.length} events, etag ${etag})`)
