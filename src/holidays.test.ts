import { describe, expect, it } from 'vitest'
import { holidayForYmd, MICRO_HOLIDAYS } from './lib/holidays'

describe('micro-holidays', () => {
  it('keeps only a few registry dates', () => {
    expect(MICRO_HOLIDAYS.length).toBeGreaterThanOrEqual(1)
    expect(MICRO_HOLIDAYS.length).toBeLessThanOrEqual(3)
  })

  it('marks Jan 1 as New Year tree', () => {
    const h = holidayForYmd('2027-01-01')
    expect(h?.id).toBe('new-year')
    expect(h?.mark).toBe('tree')
  })

  it('marks Dec 31 as NYE spark', () => {
    const h = holidayForYmd('2027-12-31')
    expect(h?.id).toBe('nye')
    expect(h?.mark).toBe('spark')
  })

  it('leaves ordinary days unmarked', () => {
    expect(holidayForYmd('2027-01-02')).toBeNull()
    expect(holidayForYmd('2027-06-15')).toBeNull()
  })
})
