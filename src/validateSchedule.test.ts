import { describe, expect, it } from 'vitest'
import scheduleJson from './data/schedule.json'
import { validateSchedule } from './lib/validateSchedule'
import type { ScheduleFile } from './lib/types'

const cfg = scheduleJson as ScheduleFile

describe('validateSchedule', () => {
  it('accepts the published schedule.json', () => {
    expect(validateSchedule(cfg)).toEqual([])
  })

  it('rejects override on an off day', () => {
    const bad: ScheduleFile = {
      ...cfg,
      timeOverrides: {
        ...cfg.timeOverrides,
        '2026-12-03': { start: '20:30', end: '08:30' },
      },
    }
    const issues = validateSchedule(bad)
    expect(issues.some((i) => i.path.includes('2026-12-03') && i.message.includes('non-work-start'))).toBe(
      true,
    )
  })

  it('rejects until before from', () => {
    const bad: ScheduleFile = {
      ...cfg,
      pattern: { ...cfg.pattern, from: '2027-01-01', until: '2026-01-01' },
    }
    expect(validateSchedule(bad).some((i) => i.path.includes('until') || i.path.includes('pattern'))).toBe(
      true,
    )
  })

  it('rejects malformed HH:mm', () => {
    const bad: ScheduleFile = {
      ...cfg,
      timeOverrides: { '2026-12-01': { start: '9:00', end: '09:00' } },
    }
    expect(validateSchedule(bad).some((i) => i.path.includes('start'))).toBe(true)
  })
})
