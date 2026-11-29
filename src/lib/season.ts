/** Active calendar season (null when season effects are off). */
export type ActiveSeason = 'spring' | 'summer' | 'autumn' | 'winter'

export type SeasonMode = 'auto' | ActiveSeason | 'off'

const MODES: SeasonMode[] = ['auto', 'winter', 'spring', 'summer', 'autumn', 'off']

/** Moscow-leaning seasons: winter starts in November. */
export function calendarSeason(month: number): ActiveSeason {
  if (month === 11 || month === 12 || month === 1 || month === 2) return 'winter'
  if (month >= 3 && month <= 5) return 'spring'
  if (month >= 6 && month <= 8) return 'summer'
  return 'autumn'
}

export function monthInZone(nowMs = Date.now(), timeZone = 'Europe/Moscow') {
  return Number(
    new Intl.DateTimeFormat('en-CA', { timeZone, month: 'numeric' }).format(new Date(nowMs)),
  )
}

export function resolveSeason(mode: SeasonMode, nowMs = Date.now(), timeZone = 'Europe/Moscow'): ActiveSeason | null {
  if (mode === 'off') return null
  if (mode === 'auto') return calendarSeason(monthInZone(nowMs, timeZone))
  return mode
}

export function isSeasonMode(value: string | null): value is SeasonMode {
  return value != null && (MODES as string[]).includes(value)
}

export function nextSeasonMode(mode: SeasonMode): SeasonMode {
  const i = MODES.indexOf(mode)
  return MODES[(i + 1) % MODES.length]!
}
