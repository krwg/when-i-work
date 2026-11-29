/**
 * Build-time / CI snippet for messengers: static OG description from schedule.json.
 * Run: node scripts/generate-status-snippet.mjs
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const cfg = JSON.parse(readFileSync(join(root, 'src/data/schedule.json'), 'utf8'))

const tz = cfg.profile.timezone
const now = Date.now()
const p = cfg.pattern
const cycle = p.workDays + p.offDays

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

const today = wallDate(now).date
let cur = p.from
let current = null
let next = null
while (cur < p.until) {
  if (isWorkStart(cur)) {
    const startMs = zonedUtc(cur, p.start)
    const endMs = zonedUtc(addDays(cur, 1), p.end)
    if (now >= startMs && now < endMs) current = { date: cur, startMs, endMs }
    if (!next && startMs > now) next = { date: cur, startMs }
  }
  cur = addDays(cur, 1)
}

let description
let title = 'When I work'
if (current) {
  description = `Working until ${p.end} (${cfg.profile.timezoneLabel}).`
  title = `Working until ${p.end}`
} else if (next) {
  description = `Off duty. Next shift ${next.date} at ${p.start} (${cfg.profile.timezoneLabel}).`
  title = 'Off duty'
} else {
  description = `Personal work calendar. ${cfg.profile.timezoneLabel}.`
}

const outDir = join(root, 'public')
mkdirSync(outDir, { recursive: true })
const payload = {
  generatedAt: new Date(now).toISOString(),
  timezone: tz,
  today,
  state: current ? 'working' : 'off',
  title,
  description,
  ogTitle: title === 'When I work' ? title : `${title}, When I work`,
  ogDescription: description,
}
writeFileSync(join(outDir, 'status.json'), `${JSON.stringify(payload, null, 2)}\n`)
writeFileSync(
  join(outDir, 'og-snippet.html'),
  `<!-- generated ${payload.generatedAt} -->
<meta property="og:title" content="${payload.ogTitle.replace(/"/g, '&quot;')}" />
<meta property="og:description" content="${payload.ogDescription.replace(/"/g, '&quot;')}" />
<meta name="description" content="${payload.ogDescription.replace(/"/g, '&quot;')}" />
`,
)
console.log('Wrote public/status.json and public/og-snippet.html')
console.log(payload.ogTitle, '—', payload.ogDescription)
