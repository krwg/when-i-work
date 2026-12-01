/** Winter effects, or none. */
export type ActiveSeason = 'winter'

export type SeasonMode = 'auto' | 'winter' | 'off'

const MODES: SeasonMode[] = ['auto', 'winter', 'off']

/** Nov–Feb in Moscow counts as winter. Other months stay plain. */
export function isWinterMonth(month: number) {
  return month === 11 || month === 12 || month === 1 || month === 2
}

export function monthInZone(nowMs = Date.now(), timeZone = 'Europe/Moscow') {
  return Number(
    new Intl.DateTimeFormat('en-CA', { timeZone, month: 'numeric' }).format(new Date(nowMs)),
  )
}

export function resolveSeason(mode: SeasonMode, nowMs = Date.now(), timeZone = 'Europe/Moscow'): ActiveSeason | null {
  if (mode === 'off') return null
  if (mode === 'winter') return 'winter'
  return isWinterMonth(monthInZone(nowMs, timeZone)) ? 'winter' : null
}

export function isSeasonMode(value: string | null): value is SeasonMode {
  return value === 'auto' || value === 'winter' || value === 'off'
}

export function nextSeasonMode(mode: SeasonMode): SeasonMode {
  const i = MODES.indexOf(mode)
  return MODES[(i + 1) % MODES.length]!
}
