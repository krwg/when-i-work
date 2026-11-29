import { describe, expect, it } from 'vitest'
import scheduleJson from './data/schedule.json'
import { activeShift, buildShifts, effectiveUntil, isWorkStartDate, shiftsToIcs } from './lib/schedule'
import { zonedDateTimeToUtc } from './lib/time'
import type { ScheduleFile } from './lib/types'

const cfg = scheduleJson as ScheduleFile

describe('2/2 pattern', () => {
  it('marks Dec 1–2 2026 as work starts and Dec 3–4 as off', () => {
    expect(isWorkStartDate(cfg, '2026-12-01')).toBe(true)
    expect(isWorkStartDate(cfg, '2026-12-02')).toBe(true)
    expect(isWorkStartDate(cfg, '2026-12-03')).toBe(false)
    expect(isWorkStartDate(cfg, '2026-12-04')).toBe(false)
    expect(isWorkStartDate(cfg, '2026-12-05')).toBe(true)
  })

  it('projects backward: Nov 27–28 start, Nov 29–30 off', () => {
    expect(isWorkStartDate(cfg, '2026-11-27')).toBe(true)
    expect(isWorkStartDate(cfg, '2026-11-28')).toBe(true)
    expect(isWorkStartDate(cfg, '2026-11-29')).toBe(false)
    expect(isWorkStartDate(cfg, '2026-11-30')).toBe(false)
  })
})

describe('effectiveUntil', () => {
  it('extends at least 12 months past the given now', () => {
    const until = effectiveUntil(cfg, Date.UTC(2026, 10, 29))
    expect(until >= '2027-11-29').toBe(true)
  })
})

describe('day timeline blocks (consecutive work nights)', () => {
  it('Dec 2 has morning spill from Dec 1 and evening start', () => {
    const shifts = buildShifts(cfg)
    const starts = new Map(shifts.map((s) => [s.date, s]))
    const ymd = '2026-12-02'
    const work = starts.has(ymd)
    const spill = starts.has('2026-12-01')
    expect(work).toBe(true)
    expect(spill).toBe(true)
  })
})

describe('overnight active shift', () => {
  it('keeps Nov 28 21:00→09:00 active at Nov 29 03:30 Moscow', () => {
    const shifts = buildShifts(cfg)
    const duringTail = zonedDateTimeToUtc('2026-11-29', '03:30', cfg.profile.timezone)
    const current = activeShift(shifts, duringTail)
    expect(current?.date).toBe('2026-11-28')
    expect(current?.start).toBe('21:00')
    expect(current?.end).toBe('09:00')
  })

  it('is off after 09:00 on Nov 29 before next start', () => {
    const shifts = buildShifts(cfg)
    const afterEnd = zonedDateTimeToUtc('2026-11-29', '10:00', cfg.profile.timezone)
    expect(activeShift(shifts, afterEnd)).toBeNull()
  })
})

describe('shiftsToIcs', () => {
  it('emits subscription hints and override times', () => {
    const shifts = buildShifts(cfg).filter((s) => s.date.startsWith('2027-11') || s.date.startsWith('2027-12'))
    const ics = shiftsToIcs(shifts, {
      name: cfg.profile.name,
      tzid: cfg.profile.timezone,
      stampMs: Date.UTC(2026, 10, 29, 12, 0, 0),
      refreshHours: 6,
    })
    expect(ics).toContain('REFRESH-INTERVAL;VALUE=DURATION:PT6H')
    expect(ics).toContain('X-WR-CALNAME:When I work')
    expect(ics).toContain('UID:2027-11-30@when-i-work')
    expect(ics).toContain('19:30–07:30')
    expect(ics).toContain('UID:2027-12-04@when-i-work')
    expect(ics).toMatch(/SUMMARY:.*20:30–08:30/)
  })
})

describe('timeOverrides Nov–Dec 2027', () => {
  it('applies early and late starts from the work calendar', () => {
    const byDate = new Map(buildShifts(cfg).map((s) => [s.date, s]))
    expect(byDate.get('2027-11-02')).toMatchObject({ start: '20:30', end: '08:30' })
    expect(byDate.get('2027-11-10')).toMatchObject({ start: '21:00', end: '09:00' })
    expect(byDate.get('2027-11-30')).toMatchObject({ start: '19:30', end: '07:30' })
    expect(byDate.get('2027-12-01')).toMatchObject({ start: '21:00', end: '09:00' })
    expect(byDate.get('2027-12-04')).toMatchObject({ start: '20:30', end: '08:30' })
    expect(byDate.get('2027-12-12')).toMatchObject({ start: '20:30', end: '08:30' })
    expect(byDate.get('2027-12-13')).toMatchObject({ start: '21:00', end: '09:00' })
    expect(byDate.get('2027-12-28')).toMatchObject({ start: '20:30', end: '08:30' })
  })

  it('keeps Nov 30 19:30→07:30 active at Dec 1 03:00 Moscow', () => {
    const shifts = buildShifts(cfg)
    const duringTail = zonedDateTimeToUtc('2027-12-01', '03:00', cfg.profile.timezone)
    const current = activeShift(shifts, duringTail)
    expect(current?.date).toBe('2027-11-30')
    expect(current?.start).toBe('19:30')
    expect(current?.end).toBe('07:30')
  })
})
