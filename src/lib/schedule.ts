import type { ScheduleFile, Shift, StatusSnapshot } from './types'
import { addDays, daysBetween, formatMs, wallDate, zonedDateTimeToUtc } from './time'

export function isWorkStartDate(cfg: ScheduleFile, ymd: string) {
  const p = cfg.pattern
  const cycle = p.workDays + p.offDays
  const idx = daysBetween(p.anchorDate, ymd)
  const phase = ((idx % cycle) + cycle) % cycle
  return phase < p.workDays
}

export function buildShifts(cfg: ScheduleFile): Shift[] {
  const p = cfg.pattern
  const tz = cfg.profile.timezone
  const out: Shift[] = []
  let cur = p.from
  while (cur < p.until) {
    if (isWorkStartDate(cfg, cur)) {
      const startMs = zonedDateTimeToUtc(cur, p.start, tz)
      const endMs = zonedDateTimeToUtc(addDays(cur, 1), p.end, tz)
      out.push({ date: cur, start: p.start, end: p.end, startMs, endMs })
    }
    cur = addDays(cur, 1)
  }
  return out.sort((a, b) => a.startMs - b.startMs)
}

export function indexStarts(shifts: Shift[]) {
  return new Map(shifts.map((s) => [s.date, s]))
}

export function activeShift(shifts: Shift[], nowMs: number) {
  return shifts.find((s) => nowMs >= s.startMs && nowMs < s.endMs) ?? null
}

export function nextShift(shifts: Shift[], nowMs: number) {
  return shifts.find((s) => s.startMs > nowMs) ?? null
}

export function computeStatus(
  shifts: Shift[],
  nowMs: number,
  formatDay: (ymd: string) => string,
  copy: { untilEnd: string; untilNext: string; noShift: string },
): StatusSnapshot {
  const current = activeShift(shifts, nowMs)
  if (current) {
    const total = Math.max(1, current.endMs - current.startMs)
    const remainMs = Math.max(0, current.endMs - nowMs)
    return {
      state: 'on',
      titleKey: 'working',
      remainMs,
      progress: Math.min(1, remainMs / total),
      hint: `${copy.untilEnd} · ${current.start}→${current.end} (${formatDay(current.date)})`,
    }
  }
  const next = nextShift(shifts, nowMs)
  if (next) {
    return {
      state: 'off',
      titleKey: 'notWorking',
      remainMs: next.startMs - nowMs,
      progress: null,
      hint: `${copy.untilNext} · ${formatDay(next.date)} ${next.start}`,
    }
  }
  return {
    state: 'off',
    titleKey: 'notWorking',
    remainMs: 0,
    progress: null,
    hint: copy.noShift,
  }
}

export function todayInZone(cfg: ScheduleFile, nowMs = Date.now()) {
  return wallDate(nowMs, cfg.profile.timezone)
}

export { formatMs }
