import { useEffect, useState } from 'react'

/** High-frequency clock for millisecond countdowns. */
export function useNow(intervalMs = 50) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    let id = 0
    const tick = () => {
      setNow(Date.now())
      id = window.setTimeout(tick, intervalMs)
    }
    id = window.setTimeout(tick, intervalMs)
    return () => window.clearTimeout(id)
  }, [intervalMs])
  return now
}
