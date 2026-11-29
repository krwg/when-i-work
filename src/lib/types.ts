export type Lang = 'en' | 'ru'
export type ThemeMode = 'auto' | 'light' | 'dark'
export type { SeasonMode, ActiveSeason } from './season'

export type HourMode = 'auto' | 'h12' | 'h24'
export type ViewMode = 'month' | 'week' | 'day'

export type ScheduleFile = {
  meta: { version: number; demo: boolean }
  profile: {
    name: string
    github: string
    /** Optional CDN URL; otherwise fetched from GitHub API for `github` login. */
    avatarUrl?: string
    headline: { ru: string; en: string } | string
    timezone: string
    timezoneLabel: string
  }
  pattern: {
    type: string
    anchorDate: string
    workDays: number
    offDays: number
    start: string
    end: string
    from: string
    until: string
    note?: string
  }
  /** Per-start-date time overrides when not the default 21:00→09:00. */
  timeOverrides?: Record<string, { start: string; end: string }>
  settings: {
    weekStartsOn: 0 | 1
  }
}

export type Shift = {
  date: string
  start: string
  end: string
  startMs: number
  endMs: number
}

export type StatusSnapshot = {
  state: 'on' | 'off'
  titleKey: 'working' | 'notWorking'
  remainMs: number
  /** Remaining / total for on-shift battery bar; null when off. */
  progress: number | null
  hint: string
}
