import { useCallback, useEffect, useMemo, useState } from 'react'
import scheduleJson from './data/schedule.json'
import { AmbientSeason } from './components/AmbientSeason'
import { Avatar } from './components/Avatar'
import { DayView } from './components/DayView'
import { MonthView } from './components/MonthView'
import { Hint } from './components/Hint'
import { SettingsMenu } from './components/SettingsMenu'
import { SeasonMark } from './components/SeasonMark'
import { StatusCard } from './components/StatusCard'
import { Toolbar } from './components/Toolbar'
import { WeekView } from './components/WeekView'
import { useHourFormat } from './hooks/useHourFormat'
import { useSeason } from './hooks/useSeason'
import { useTheme } from './hooks/useTheme'
import { dowLabels, formatDayHeading, formatDayLabel, formatMonthTitle } from './lib/format'
import { useIsMobileLayout } from './hooks/useMediaQuery'
import { formatHm, formatHmRange, shouldCompactHours } from './lib/hours'
import { detectLang, I18N, type I18nKey } from './lib/i18n'
import { githubProfileUrl } from './lib/github'
import { buildShifts, effectiveUntil, indexStarts, shiftsToIcs, todayInZone } from './lib/schedule'
import { addDays, dowMon0, parseYmd, weekDates } from './lib/time'
import { isEmbedMode, readUrlState, writeUrlState } from './lib/urlState'
import type { Lang, ScheduleFile, ViewMode } from './lib/types'

const cfg = scheduleJson as ScheduleFile

function isSameViewToday(view: ViewMode, selected: string, today: string) {
  if (view === 'day') return selected === today
  if (view === 'week') {
    const sel = weekDates(selected, cfg.settings.weekStartsOn)
    return sel.includes(today)
  }
  const s = parseYmd(selected)
  const t = parseYmd(today)
  return s.y === t.y && s.m === t.m
}

export default function App() {
  const url0 = readUrlState()
  const embed = isEmbedMode()
  const { mode: themeMode, cycle: cycleTheme } = useTheme()
  const { mode: seasonMode, season, cycle: cycleSeason } = useSeason(cfg.profile.timezone)
  const { mode: hourMode, cycle: cycleHours } = useHourFormat()
  const [lang, setLang] = useState<Lang>(() => url0.lang ?? detectLang())
  const [view, setView] = useState<ViewMode>('month')
  const [selected, setSelected] = useState(() => url0.date ?? todayInZone(cfg))
  const [copied, setCopied] = useState(false)
  const [copiedIcs, setCopiedIcs] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [online, setOnline] = useState(() => navigator.onLine)
  const [tick, setTick] = useState(0)

  const t = useCallback((key: I18nKey) => I18N[lang][key], [lang])

  const shifts = useMemo(() => buildShifts(cfg), [])
  const starts = useMemo(() => indexStarts(shifts), [shifts])
  const today = todayInZone(cfg)
  const cursor = parseYmd(selected)
  const until = useMemo(() => effectiveUntil(cfg), [])
  const onTodayView = isSameViewToday(view, selected, today)

  const formatDay = useCallback(
    (ymd: string) => formatDayLabel(ymd, lang, cfg.profile.timezone),
    [lang],
  )
  const mobile = useIsMobileLayout()
  const formatTime = useCallback((hm: string) => formatHm(hm, hourMode, lang), [hourMode, lang])
  const hourCompact = shouldCompactHours(hourMode, lang, mobile)

  useEffect(() => {
    const id = window.setInterval(() => setTick((n) => n + 1), 30_000)
    return () => window.clearInterval(id)
  }, [])

  const rangeNote = useMemo(() => {
    if (selected < cfg.pattern.from) return t('beforeRange')
    if (selected >= until) return t('afterRange')
    return null
  }, [selected, t, until])

  const goToday = useCallback(() => {
    setSelected(todayInZone(cfg))
  }, [])

  const shift = useCallback(
    (delta: number) => {
      setSelected((prev) => {
        const cur = parseYmd(prev)
        if (view === 'month') {
          let { y, m } = cur
          m += delta
          if (m < 1) {
            m = 12
            y -= 1
          }
          if (m > 12) {
            m = 1
            y += 1
          }
          return `${y}-${String(m).padStart(2, '0')}-01`
        }
        if (view === 'week') return addDays(prev, delta * 7)
        return addDays(prev, delta)
      })
    },
    [view],
  )

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dataset.embed = embed ? '1' : '0'
    localStorage.setItem('kogda.lang', lang)
    writeUrlState({ lang, date: selected, embed })
    document.title = 'When I work'
  }, [lang, selected, embed])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === 't' || e.key === 'T') goToday()
      if (e.key === 'ArrowLeft') shift(-1)
      if (e.key === 'ArrowRight') shift(1)
      if (e.key === '1') setView('month')
      if (e.key === '2') setView('week')
      if (e.key === '3') setView('day')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [goToday, shift])

  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])

  function viewTitle() {
    if (view === 'month') return formatMonthTitle(cursor.y, cursor.m, lang)
    if (view === 'week') {
      const days = weekDates(selected, cfg.settings.weekStartsOn)
      return `${t('weekOf')} ${formatDay(days[0])} – ${formatDay(days[6])}`
    }
    return formatDayHeading(selected, lang)
  }

  async function copyLink() {
    try {
      const href = writeUrlState({ lang, date: selected, embed })
      await navigator.clipboard.writeText(href)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      /* ignore */
    }
  }

  function shiftsIcsUrl() {
    const base = import.meta.env.BASE_URL.endsWith('/')
      ? import.meta.env.BASE_URL
      : `${import.meta.env.BASE_URL}/`
    return new URL(`${base}shifts.ics`, window.location.origin).href
  }

  async function copyIcsLink() {
    try {
      await navigator.clipboard.writeText(shiftsIcsUrl())
      setCopiedIcs(true)
      window.setTimeout(() => setCopiedIcs(false), 1600)
    } catch {
      /* ignore */
    }
  }

  function exportIcs() {
    const ics = shiftsToIcs(shifts, {
      name: cfg.profile.name,
      tzid: cfg.profile.timezone,
      calName: 'When I work',
    })
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'when-i-work.ics'
    a.click()
    URL.revokeObjectURL(url)
  }

  const headline =
    typeof cfg.profile.headline === 'string' ? cfg.profile.headline : cfg.profile.headline[lang]

  const upcoming = useMemo(() => {
    const now = Date.now()
    return shifts.filter((s) => s.startMs > now).slice(0, 4)
  }, [shifts, tick])

  return (
    <div className={`app${menuOpen ? ' menu-open' : ''}${embed ? ' is-embed' : ''}${season ? ` is-season is-${season}` : ''}`}>
      {season && !embed ? <AmbientSeason season={season} /> : null}
      {!embed ? (
        <button
          type="button"
          className="menu-toggle pressable"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          {t('menu')}
        </button>
      ) : null}

      <aside className="sidebar" id="sidebar">
        <div className="brand">
          <Avatar
            login={cfg.profile.github}
            name={cfg.profile.name}
            size={42}
            avatarUrl={cfg.profile.avatarUrl}
          />
          <div className="brand-text">
            <p className="brand-kicker">{headline}</p>
            <h1 className="brand-name">{cfg.profile.name}</h1>
            {!embed ? (
              <a
                className="brand-handle"
                href={githubProfileUrl(cfg.profile.github)}
                target="_blank"
                rel="noreferrer"
              >
                @{cfg.profile.github}
              </a>
            ) : null}
          </div>
        </div>

        <div className="status-sticky">
          <StatusCard
            shifts={shifts}
            formatDay={formatDay}
            formatTime={formatTime}
            season={season}
            labels={{
              now: t('now'),
              working: t('working'),
              notWorking: t('notWorking'),
              notWorkingUntil: t('notWorkingUntil'),
              untilEndHint: t('untilEndHint'),
              untilNextHint: t('untilNextHint'),
              noShift: t('noShift'),
              statusHint: t('statusHint'),
            }}
          />
        </div>

        {!embed ? (
          <>
            <section className="side-block">
              <h2 className="side-title">{t('upcoming')}</h2>
              <ul className="upcoming-list upcoming-timeline">
                {upcoming.length ? (
                  upcoming.map((s, i) => (
                    <li key={s.date + s.start} className={i === 0 ? 'is-next' : 'is-later'}>
                      <button
                        type="button"
                        className={`upcoming-node pressable${s.date === selected ? ' is-selected' : ''}${i === 0 ? ' is-next' : ''}`}
                        onClick={() => {
                          setSelected(s.date)
                          setView('day')
                          setMenuOpen(false)
                        }}
                      >
                        <span className="upcoming-track" aria-hidden>
                          <span className="upcoming-dot" />
                        </span>
                        <span className="upcoming-copy">
                          <span className="upcoming-dow">{dowLabels(lang)[dowMon0(s.date)]}</span>
                          <strong>{formatDay(s.date)}</strong>
                        </span>
                        <span className="upcoming-time">
                          {formatHmRange(s.start, s.end, hourMode, lang, { compact: hourCompact })}
                        </span>
                      </button>
                    </li>
                  ))
                ) : (
                  <li className="upcoming-empty">
                    <strong>{t('noShift')}</strong>
                  </li>
                )}
              </ul>
            </section>

            <section className="side-block side-secondary">
              <h2 className="side-title">
                {t('legend')}
                <Hint
                  text={
                    season === 'winter'
                      ? t('tipWinter')
                      : season === 'spring'
                        ? t('tipSpring')
                        : season === 'summer'
                          ? t('tipSummer')
                          : season === 'autumn'
                            ? t('tipAutumn')
                            : t('tip')
                  }
                  label={t('tipLabel')}
                />
              </h2>
              <ul className="cal-list">
                <li>
                  {season ? (
                    <span className="dot snow">
                      <SeasonMark season={season} size={12} />
                    </span>
                  ) : (
                    <span className="dot work" />
                  )}
                  {t('work')}
                </li>
                <li>
                  {season ? (
                    <span className="dot snow-outline">
                      <SeasonMark season={season} size={12} variant="outline" />
                    </span>
                  ) : (
                    <span className="dot spill" />
                  )}
                  {t('spillMorning')}
                </li>
                <li>
                  <span className="dot off" />
                  {t('off')}
                </li>
              </ul>
            </section>

            <div className="sidebar-foot">
              <SettingsMenu
                lang={lang}
                themeMode={themeMode}
                seasonMode={seasonMode}
                hourMode={hourMode}
                copied={copied}
                copiedIcs={copiedIcs}
                labels={{
                  settings: t('settings'),
                  language: t('language'),
                  theme: t('theme'),
                  themeAuto: t('themeAuto'),
                  themeLight: t('themeLight'),
                  themeDark: t('themeDark'),
                  season: t('season'),
                  seasonAuto: t('seasonAuto'),
                  seasonSpring: t('seasonSpring'),
                  seasonSummer: t('seasonSummer'),
                  seasonAutumn: t('seasonAutumn'),
                  seasonWinter: t('seasonWinter'),
                  seasonOff: t('seasonOff'),
                  hours: t('hours'),
                  hoursAuto: t('hoursAuto'),
                  hours12: t('hours12'),
                  hours24: t('hours24'),
                  copyLink: t('copyLink'),
                  copied: t('copied'),
                  copyIcs: t('copyIcs'),
                  copiedIcs: t('copiedIcs'),
                  exportIcs: t('exportIcs'),
                }}
                onLang={setLang}
                onTheme={cycleTheme}
                onSeason={cycleSeason}
                onHours={cycleHours}
                onCopy={copyLink}
                onCopyIcs={copyIcsLink}
                onExportIcs={exportIcs}
              />
              <p className="tz-note">
                {cfg.profile.timezoneLabel}
                {!online ? (
                  <>
                    <br />
                    {t('offline')}
                  </>
                ) : null}
              </p>
            </div>
          </>
        ) : null}
      </aside>

      {menuOpen ? (
        <button type="button" className="scrim" aria-label="Close" onClick={() => setMenuOpen(false)} />
      ) : null}

      {!embed ? (
        <main className="main">
          <Toolbar
            title={viewTitle()}
            view={view}
            showToday={!onTodayView}
            onView={setView}
            onToday={goToday}
            onPrev={() => shift(-1)}
            onNext={() => shift(1)}
            labels={{
              month: t('month'),
              week: t('week'),
              day: t('day'),
              today: t('today'),
            }}
          />

          {rangeNote ? <p className="range-banner">{rangeNote}</p> : null}

          <div className="view-root" key={`${view}-${selected.slice(0, 7)}`}>
            {view === 'month' ? (
            <MonthView
              year={cursor.y}
              month={cursor.m}
              weekStartsOn={cfg.settings.weekStartsOn}
              lang={lang}
              today={today}
              selected={selected}
              starts={starts}
              season={season}
              hourMode={hourMode}
              onSelect={(ymd) => {
                setSelected(ymd)
                setView('day')
              }}
            />
          ) : null}
          {view === 'week' ? (
              <WeekView
                anchor={selected}
                weekStartsOn={cfg.settings.weekStartsOn}
                lang={lang}
                today={today}
                selected={selected}
                starts={starts}
                hourMode={hourMode}
                offLabel={t('off')}
                todayLabel={t('today')}
                onSelect={(ymd) => {
                  setSelected(ymd)
                  setView('day')
                }}
              />
            ) : null}
            {view === 'day' ? (
              <DayView
                ymd={selected}
                lang={lang}
                cfg={cfg}
                starts={starts}
                hourMode={hourMode}
                labels={{
                  off: t('off'),
                  continuesFrom: t('continuesFrom'),
                  schedule: t('schedule'),
                  onLine: t('onLine'),
                }}
              />
            ) : null}
          </div>

          {!onTodayView ? (
            <button
              type="button"
              className="today-fab pressable"
              onClick={goToday}
              aria-label={t('backToday')}
              title={t('backToday')}
            >
              <span className="today-fab-icon" aria-hidden>
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <rect x="2.5" y="3.5" width="13" height="12" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
                  <path d="M2.5 7h13" stroke="currentColor" strokeWidth="1.6" />
                  <path d="M6 2.5v2M12 2.5v2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  <circle cx="9" cy="11.5" r="1.4" fill="currentColor" />
                </svg>
              </span>
              <span className="today-fab-label">{t('today')}</span>
            </button>
          ) : null}
        </main>
      ) : null}
    </div>
  )
}
