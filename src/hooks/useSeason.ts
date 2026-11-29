import { useEffect, useState } from 'react'
import type { SeasonMode } from '../lib/types'

/** Nov–Feb in the given IANA zone counts as winter for Auto (Moscow winters start early). */
export function isWinterMonth(nowMs = Date.now(), timeZone = 'Europe/Moscow') {
  const month = Number(
    new Intl.DateTimeFormat('en-CA', { timeZone, month: 'numeric' }).format(new Date(nowMs)),
  )
  return month === 11 || month === 12 || month === 1 || month === 2
}

function detect(): SeasonMode {
  const saved = localStorage.getItem('kogda.season')
  if (saved === 'auto' || saved === 'winter' || saved === 'off') return saved
  return 'auto'
}

export function useSeason(timeZone = 'Europe/Moscow') {
  const [mode, setMode] = useState<SeasonMode>(detect)
  const active = mode === 'winter' || (mode === 'auto' && isWinterMonth(Date.now(), timeZone))

  useEffect(() => {
    document.documentElement.dataset.season = active ? 'winter' : 'none'
    localStorage.setItem('kogda.season', mode)
  }, [mode, active])

  function cycle() {
    setMode((m) => (m === 'auto' ? 'winter' : m === 'winter' ? 'off' : 'auto'))
  }

  return { mode, active, setMode, cycle }
}
