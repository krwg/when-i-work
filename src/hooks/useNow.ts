import { useEffect, useState } from 'react'

/**
 * Wall clock for countdowns. Ticks only while the tab is visible
 * so a hidden page does not keep waking the main thread.
 */
export function useNow(intervalMs = 50) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    let timer = 0
    let stopped = false

    const arm = () => {
      window.clearTimeout(timer)
      if (stopped || document.hidden) return
      timer = window.setTimeout(() => {
        if (stopped || document.hidden) return
        setNow(Date.now())
        arm()
      }, intervalMs)
    }

    const onVis = () => {
      if (document.hidden) {
        window.clearTimeout(timer)
        return
      }
      setNow(Date.now())
      arm()
    }

    onVis()
    document.addEventListener('visibilitychange', onVis)
    return () => {
      stopped = true
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [intervalMs])

  return now
}
