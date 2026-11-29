import { useEffect, useState } from 'react'
import {
  calendarSeason,
  isSeasonMode,
  monthInZone,
  nextSeasonMode,
  resolveSeason,
  type SeasonMode,
} from '../lib/season'

export type { ActiveSeason, SeasonMode } from '../lib/season'
export { calendarSeason } from '../lib/season'

export function isWinterMonth(nowMs = Date.now(), timeZone = 'Europe/Moscow') {
  return calendarSeason(monthInZone(nowMs, timeZone)) === 'winter'
}

function detect(): SeasonMode {
  const saved = localStorage.getItem('kogda.season')
  if (isSeasonMode(saved)) return saved
  return 'auto'
}

export function useSeason(timeZone = 'Europe/Moscow') {
  const [mode, setMode] = useState<SeasonMode>(detect)
  const season = resolveSeason(mode, Date.now(), timeZone)

  useEffect(() => {
    document.documentElement.dataset.season = season ?? 'none'
    localStorage.setItem('kogda.season', mode)
  }, [mode, season])

  function cycle() {
    setMode((m) => nextSeasonMode(m))
  }

  return { mode, season, setMode, cycle }
}
