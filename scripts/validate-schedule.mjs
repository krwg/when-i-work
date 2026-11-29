/**
 * Validate schedule.json (shape + 2/2 override coherence).
 * Exit 1 on any issue. Also requires src/data and data/ copies to match.
 *
 *   npm run validate:schedule
 */
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const srcPath = join(root, 'src/data/schedule.json')
const dataPath = join(root, 'data/schedule.json')

const srcRaw = readFileSync(srcPath, 'utf8')
const dataRaw = readFileSync(dataPath, 'utf8')

if (srcRaw !== dataRaw) {
  console.error('FAIL: src/data/schedule.json and data/schedule.json differ — sync them.')
  process.exit(1)
}

const cfg = JSON.parse(srcRaw)

const YMD = /^\d{4}-\d{2}-\d{2}$/
const HM = /^([01]\d|2[0-3]):[0-5]\d$/

function daysBetween(a, b) {
  const [ay, am, ad] = a.split('-').map(Number)
  const [by, bm, bd] = b.split('-').map(Number)
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86400000)
}

function isValidYmd(ymd) {
  if (!YMD.test(ymd)) return false
  const [y, m, d] = ymd.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d
}

function isWorkStart(file, ymd) {
  const p = file.pattern
  const cycle = p.workDays + p.offDays
  const idx = daysBetween(p.anchorDate, ymd)
  const phase = ((idx % cycle) + cycle) % cycle
  return phase < p.workDays
}

function validate(file) {
  const issues = []
  const p = file.pattern
  if (!file.meta || typeof file.meta.version !== 'number' || typeof file.meta.demo !== 'boolean') {
    issues.push({ path: 'meta', message: 'version + demo required' })
  }
  if (!file.profile?.name || !file.profile.github || !file.profile.timezone) {
    issues.push({ path: 'profile', message: 'name, github, timezone required' })
  }
  if (!p || p.type !== '2/2') issues.push({ path: 'pattern.type', message: 'expected 2/2' })
  if (!isValidYmd(p?.anchorDate)) issues.push({ path: 'pattern.anchorDate', message: 'invalid' })
  if (!isValidYmd(p?.from) || !isValidYmd(p?.until) || !(p.from < p.until)) {
    issues.push({ path: 'pattern.range', message: 'from < until required' })
  }
  if (p && isValidYmd(p.anchorDate) && (p.anchorDate < p.from || p.anchorDate >= p.until)) {
    issues.push({ path: 'pattern.anchorDate', message: 'must lie in [from, until)' })
  }
  if (!HM.test(p?.start ?? '') || !HM.test(p?.end ?? '')) {
    issues.push({ path: 'pattern.start/end', message: 'invalid HH:mm' })
  }
  if (file.settings?.weekStartsOn !== 0 && file.settings?.weekStartsOn !== 1) {
    issues.push({ path: 'settings.weekStartsOn', message: 'must be 0 or 1' })
  }
  for (const [ymd, times] of Object.entries(file.timeOverrides ?? {})) {
    if (!isValidYmd(ymd)) {
      issues.push({ path: `timeOverrides.${ymd}`, message: 'bad key' })
      continue
    }
    if (!HM.test(times?.start ?? '') || !HM.test(times?.end ?? '')) {
      issues.push({ path: `timeOverrides.${ymd}`, message: 'bad times' })
    }
    if (ymd < p.from || ymd >= p.until) {
      issues.push({ path: `timeOverrides.${ymd}`, message: 'outside from…until' })
    }
    if (!isWorkStart(file, ymd)) {
      issues.push({ path: `timeOverrides.${ymd}`, message: 'non-work-start (2/2 drift)' })
    }
    if (times?.start === p.start && times?.end === p.end) {
      issues.push({ path: `timeOverrides.${ymd}`, message: 'redundant default times' })
    }
  }
  return issues
}

const issues = validate(cfg)
const overrideCount = Object.keys(cfg.timeOverrides ?? {}).length

if (issues.length) {
  console.error(`FAIL: ${issues.length} schedule issue(s)`)
  for (const i of issues) console.error(`  • ${i.path}: ${i.message}`)
  process.exit(1)
}

console.log(
  `OK schedule.json — ${overrideCount} timeOverrides, pattern ${cfg.pattern.from} → ${cfg.pattern.until}`,
)
console.log('Schema reference: schemas/schedule.schema.json')
