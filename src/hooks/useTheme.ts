import { useEffect, useState } from 'react'
import type { ThemeMode } from '../lib/types'

function detect(): ThemeMode {
  const saved = localStorage.getItem('kogda.theme')
  if (saved === 'auto' || saved === 'light' || saved === 'dark') return saved
  return 'auto'
}

export function useTheme() {
  const [mode, setMode] = useState<ThemeMode>(detect)

  useEffect(() => {
    const dark =
      mode === 'dark' ||
      (mode === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches)
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    localStorage.setItem('kogda.theme', mode)

    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => {
      if (mode === 'auto') {
        document.documentElement.dataset.theme = mq.matches ? 'dark' : 'light'
      }
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [mode])

  function cycle() {
    setMode((m) => (m === 'auto' ? 'light' : m === 'light' ? 'dark' : 'auto'))
  }

  return { mode, setMode, cycle }
}
