import { describe, expect, it } from 'vitest'
import { calendarSeason, nextSeasonMode, resolveSeason } from './lib/season'

describe('calendarSeason', () => {
  it('keeps Nov–Feb as winter', () => {
    expect(calendarSeason(11)).toBe('winter')
    expect(calendarSeason(12)).toBe('winter')
    expect(calendarSeason(1)).toBe('winter')
    expect(calendarSeason(2)).toBe('winter')
  })

  it('maps spring / summer / autumn', () => {
    expect(calendarSeason(3)).toBe('spring')
    expect(calendarSeason(5)).toBe('spring')
    expect(calendarSeason(6)).toBe('summer')
    expect(calendarSeason(8)).toBe('summer')
    expect(calendarSeason(9)).toBe('autumn')
    expect(calendarSeason(10)).toBe('autumn')
  })
})

describe('resolveSeason', () => {
  it('returns null when off', () => {
    expect(resolveSeason('off')).toBeNull()
  })

  it('honours an explicit pick', () => {
    expect(resolveSeason('summer')).toBe('summer')
  })
})

describe('nextSeasonMode', () => {
  it('cycles Auto → Winter → … → Off → Auto', () => {
    expect(nextSeasonMode('auto')).toBe('winter')
    expect(nextSeasonMode('winter')).toBe('spring')
    expect(nextSeasonMode('spring')).toBe('summer')
    expect(nextSeasonMode('summer')).toBe('autumn')
    expect(nextSeasonMode('autumn')).toBe('off')
    expect(nextSeasonMode('off')).toBe('auto')
  })
})
