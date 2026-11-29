/**
 * Build-time / CI status API + OG snippet from schedule.json.
 * Public endpoint: https://krwg.github.io/when-i-work/status.json
 *
 * Shape is versioned (`version`). Bump version on breaking renames/removals.
 * Run: node scripts/generate-status-snippet.mjs
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

/** Bump when removing/renaming fields consumers rely on. */
const STATUS_API_VERSION = 1
const SITE_URL = 'https://krwg.github.io/when-i-work/'
const STATUS_URL = `${SITE_URL}status.json`
const REFRESH_HINT_HOURS = 6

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

function shiftTimes(ymd) {
  const o = overrides[ymd]
  return { start: o?.start ?? p.start, end: o?.end ?? p.end }
}

const today = wallDate(now).date
const until = effectiveUntil()
let cur = p.from
let current = null
let next = null
while (cur < until) {
  if (isWorkStart(cur)) {
    const { start, end } = shiftTimes(cur)
    const startMs = zonedUtc(cur, start)
    const endMs = zonedUtc(addDays(cur, 1), end)
    if (now >= startMs && now < endMs) {
      current = { date: cur, start, end, startMs, endMs }
    }
    if (!next && startMs > now) {
      next = { date: cur, start, end, startMs }
    }
  }
  cur = addDays(cur, 1)
}

let description
let title = 'When I work'
if (current) {
  description = `Working until ${current.end} (${cfg.profile.timezoneLabel}).`
  title = `Working until ${current.end}`
} else if (next) {
  description = `Off duty. Next shift ${next.date} at ${next.start} (${cfg.profile.timezoneLabel}).`
  title = 'Off duty'
} else {
  description = `Personal work calendar. ${cfg.profile.timezoneLabel}.`
}

const payload = {
  version: STATUS_API_VERSION,
  generatedAt: new Date(now).toISOString(),
  timezone: tz,
  timezoneLabel: cfg.profile.timezoneLabel,
  today,
  state: current ? 'working' : 'off',
  title,
  description,
  ogTitle: title === 'When I work' ? title : `${title}, When I work`,
  ogDescription: description,
  current: current
    ? { date: current.date, start: current.start, end: current.end }
    : null,
  next: next ? { date: next.date, start: next.start, end: next.end } : null,
  url: SITE_URL,
  statusUrl: STATUS_URL,
  refreshHintHours: REFRESH_HINT_HOURS,
}

const outDir = join(root, 'public')
mkdirSync(outDir, { recursive: true })
writeFileSync(join(outDir, 'status.json'), `${JSON.stringify(payload, null, 2)}\n`)
writeFileSync(
  join(outDir, 'og-snippet.html'),
  `<!-- generated ${payload.generatedAt} status API v${STATUS_API_VERSION} -->
<meta property="og:title" content="${payload.ogTitle.replace(/"/g, '&quot;')}" />
<meta property="og:description" content="${payload.ogDescription.replace(/"/g, '&quot;')}" />
<meta name="description" content="${payload.ogDescription.replace(/"/g, '&quot;')}" />
`,
)
const schemaBody = `${JSON.stringify(
  {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    $id: STATUS_URL.replace(/status\.json$/, 'status.schema.json'),
    title: 'When I work status API',
    type: 'object',
    required: [
      'version',
      'generatedAt',
      'timezone',
      'today',
      'state',
      'title',
      'description',
      'ogTitle',
      'ogDescription',
    ],
    properties: {
      version: { type: 'integer', const: STATUS_API_VERSION },
      generatedAt: { type: 'string', format: 'date-time' },
      timezone: { type: 'string' },
      timezoneLabel: { type: 'string' },
      today: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
      state: { type: 'string', enum: ['working', 'off'] },
      title: { type: 'string' },
      description: { type: 'string' },
      ogTitle: { type: 'string' },
      ogDescription: { type: 'string' },
      current: {
        oneOf: [
          { type: 'null' },
          {
            type: 'object',
            required: ['date', 'start', 'end'],
            properties: {
              date: { type: 'string' },
              start: { type: 'string' },
              end: { type: 'string' },
            },
          },
        ],
      },
      next: {
        oneOf: [
          { type: 'null' },
          {
            type: 'object',
            required: ['date', 'start', 'end'],
            properties: {
              date: { type: 'string' },
              start: { type: 'string' },
              end: { type: 'string' },
            },
          },
        ],
      },
      url: { type: 'string', format: 'uri' },
      statusUrl: { type: 'string', format: 'uri' },
      refreshHintHours: { type: 'number' },
    },
  },
  null,
  2,
)}\n`
writeFileSync(join(outDir, 'status.schema.json'), schemaBody)
mkdirSync(join(root, 'schemas'), { recursive: true })
writeFileSync(join(root, 'schemas/status.schema.json'), schemaBody)

console.log('Wrote public/status.json, status.schema.json, og-snippet.html')
console.log(`v${STATUS_API_VERSION}`, payload.ogTitle, '—', payload.ogDescription)
