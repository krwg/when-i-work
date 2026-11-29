import type { ScheduleFile } from './types'
import { daysBetween } from './time'

const YMD = /^\d{4}-\d{2}-\d{2}$/
const HM = /^([01]\d|2[0-3]):[0-5]\d$/

function isWorkStart(cfg: ScheduleFile, ymd: string) {
  const p = cfg.pattern
  const cycle = p.workDays + p.offDays
  const idx = daysBetween(p.anchorDate, ymd)
  const phase = ((idx % cycle) + cycle) % cycle
  return phase < p.workDays
}

function isValidYmd(ymd: string) {
  if (!YMD.test(ymd)) return false
  const [y, m, d] = ymd.split('-').map(Number)
  const dt = new Date(Date.UTC(y!, m! - 1, d!))
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m! - 1 && dt.getUTCDate() === d
}

export type ScheduleValidationIssue = {
  path: string
  message: string
}

/** Structural + 2/2 coherence checks for schedule.json. */
export function validateSchedule(cfg: ScheduleFile): ScheduleValidationIssue[] {
  const issues: ScheduleValidationIssue[] = []

  if (!cfg.meta || typeof cfg.meta.version !== 'number' || typeof cfg.meta.demo !== 'boolean') {
    issues.push({ path: 'meta', message: 'meta.version (number) and meta.demo (boolean) required' })
  }

  const profile = cfg.profile
  if (!profile?.name || !profile.github || !profile.timezone || !profile.timezoneLabel) {
    issues.push({ path: 'profile', message: 'name, github, timezone, timezoneLabel required' })
  }
  if (profile && typeof profile.headline === 'object') {
    if (!profile.headline.en || !profile.headline.ru) {
      issues.push({ path: 'profile.headline', message: 'headline.en and headline.ru required' })
    }
  } else if (profile && typeof profile.headline !== 'string') {
    issues.push({ path: 'profile.headline', message: 'headline must be string or {en,ru}' })
  }

  const p = cfg.pattern
  if (!p) {
    issues.push({ path: 'pattern', message: 'pattern required' })
    return issues
  }

  if (p.type !== '2/2') {
    issues.push({ path: 'pattern.type', message: `expected "2/2", got ${JSON.stringify(p.type)}` })
  }
  if (!Number.isInteger(p.workDays) || p.workDays < 1) {
    issues.push({ path: 'pattern.workDays', message: 'must be integer >= 1' })
  }
  if (!Number.isInteger(p.offDays) || p.offDays < 1) {
    issues.push({ path: 'pattern.offDays', message: 'must be integer >= 1' })
  }
  for (const key of ['anchorDate', 'from', 'until'] as const) {
    if (!isValidYmd(p[key])) {
      issues.push({ path: `pattern.${key}`, message: `invalid date ${JSON.stringify(p[key])}` })
    }
  }
  for (const key of ['start', 'end'] as const) {
    if (!HM.test(p[key])) {
      issues.push({ path: `pattern.${key}`, message: `invalid HH:mm ${JSON.stringify(p[key])}` })
    }
  }
  if (isValidYmd(p.from) && isValidYmd(p.until) && !(p.from < p.until)) {
    issues.push({ path: 'pattern.until', message: 'until must be after from' })
  }
  if (isValidYmd(p.anchorDate) && isValidYmd(p.from) && isValidYmd(p.until)) {
    if (p.anchorDate < p.from || p.anchorDate >= p.until) {
      issues.push({
        path: 'pattern.anchorDate',
        message: 'anchorDate should lie within [from, until)',
      })
    }
  }

  if (cfg.settings?.weekStartsOn !== 0 && cfg.settings?.weekStartsOn !== 1) {
    issues.push({ path: 'settings.weekStartsOn', message: 'must be 0 (Sun) or 1 (Mon)' })
  }

  const overrides = cfg.timeOverrides ?? {}
  for (const [ymd, times] of Object.entries(overrides)) {
    if (!isValidYmd(ymd)) {
      issues.push({ path: `timeOverrides.${ymd}`, message: 'key must be YYYY-MM-DD' })
      continue
    }
    if (!HM.test(times?.start ?? '')) {
      issues.push({ path: `timeOverrides.${ymd}.start`, message: 'invalid HH:mm' })
    }
    if (!HM.test(times?.end ?? '')) {
      issues.push({ path: `timeOverrides.${ymd}.end`, message: 'invalid HH:mm' })
    }
    if (ymd < p.from || ymd >= p.until) {
      issues.push({
        path: `timeOverrides.${ymd}`,
        message: 'override outside pattern.from…until',
      })
    }
    if (!isWorkStart(cfg, ymd)) {
      issues.push({
        path: `timeOverrides.${ymd}`,
        message: 'override on a non-work-start day (2/2 drift)',
      })
    }
    if (times?.start === p.start && times?.end === p.end) {
      issues.push({
        path: `timeOverrides.${ymd}`,
        message: 'redundant override equals default pattern times',
      })
    }
  }

  return issues
}
