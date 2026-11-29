import { useCallback, useEffect, useMemo, useState } from 'react'
import scheduleJson from './data/schedule.json'
import { Avatar } from './components/Avatar'
import { DayView } from './components/DayView'
import { MonthView } from './components/MonthView'
import { Hint } from './components/Hint'
import { SettingsMenu } from './components/SettingsMenu'
import { StatusCard } from './components/StatusCard'
import { Toolbar } from './components/Toolbar'
import { WeekView } from './components/WeekView'
import { useTheme } from './hooks/useTheme'
import { formatDayHeading, formatDayLabel, formatMonthTitle } from './lib/format'
import { detectLang, I18N, type I18nKey } from './lib/i18n'
import { githubProfileUrl } from './lib/github'
import { buildShifts, indexStarts, todayInZone } from './lib/schedule'
import { addDays, parseYmd, weekDates } from './lib/time'
import { readUrlState, writeUrlState } from './lib/urlState'
import type { Lang, ScheduleFile, ViewMode } from './lib/types'

const cfg = scheduleJson as ScheduleFile

export default function App() {
  const url0 = readUrlState()
  const { mode: themeMode, cycle: cycleTheme } = useTheme()
  const [lang, setLang] = useState<Lang>(() => url0.lang ?? detectLang())
  const [view, setView] = useState<ViewMode>('month')
  const [selected, setSelected] = useState(() => url0.date ?? todayInZone(cfg))
  const [copied, setCopied] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [online, setOnline] = useState(() => navigator.onLine)
  const [tick, setTick] = useState(0)

  const t = useCallback((key: I18nKey) => I18N[lang][key], [lang])

  const shifts = useMemo(() => buildShifts(cfg), [])
  const starts = useMemo(() => indexStarts(shifts), [shifts])
  const today = todayInZone(cfg)
  const cursor = parseYmd(selected)

  const formatDay = useCallback(
    (ymd: string) => formatDayLabel(ymd, lang, cfg.profile.timezone),
    [lang],
  )

  useEffect(() => {
    const id = window.setInterval(() => setTick((n) => n + 1), 30_000)
    return () => window.clearInterval(id)
  }, [])

  const rangeNote = useMemo(() => {
    if (selected < cfg.pattern.from) return t('beforeRange')
    if (selected >= cfg.pattern.until) return t('afterRange')
    return null
  }, [selected, t])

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
    localStorage.setItem('kogda.lang', lang)
    writeUrlState({ lang, date: selected })
    const headline =
      typeof cfg.profile.headline === 'string' ? cfg.profile.headline : cfg.profile.headline[lang]
    document.title = `${headline} · ${cfg.profile.name}`
  }, [lang, selected])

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
      const href = writeUrlState({ lang, date: selected })
      await navigator.clipboard.writeText(href)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      /* ignore */
    }
  }

  function setLangAndUrl(next: Lang) {
    setLang(next)
  }

  const headline =
    typeof cfg.profile.headline === 'string' ? cfg.profile.headline : cfg.profile.headline[lang]

  const upcoming = useMemo(() => {
    const now = Date.now()
    return shifts.filter((s) => s.startMs > now).slice(0, 4)
  }, [shifts, tick])

  return (
    <div className={`app${menuOpen ? ' menu-open' : ''}`}>
      <button
        type="button"
        className="menu-toggle"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((v) => !v)}
      >
        {t('menu')}
      </button>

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
            <a
              className="brand-handle"
              href={githubProfileUrl(cfg.profile.github)}
              target="_blank"
              rel="noreferrer"
            >
              @{cfg.profile.github}
            </a>
          </div>
        </div>

        <div className="status-sticky">
          <StatusCard
            shifts={shifts}
            formatDay={formatDay}
            labels={{
              now: t('now'),
              working: t('working'),
              notWorking: t('notWorking'),
              untilEnd: t('untilEnd'),
              untilNext: t('untilNext'),
              noShift: t('noShift'),
              statusHint: t('statusHint'),
            }}
          />
        </div>

        <section className="side-block">
          <h2 className="side-title">{t('upcoming')}</h2>
          <ul className="upcoming-list">
            {upcoming.length ? (
              upcoming.map((s) => (
                <li key={s.date + s.start}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelected(s.date)
                      setView('day')
                      setMenuOpen(false)
                    }}
                  >
                    <strong>{formatDay(s.date)}</strong>
                    <span>
                      {s.start}–{s.end}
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
            <Hint text={t('tip')} label={t('tipLabel')} />
          </h2>
          <ul className="cal-list">
            <li>
              <span className="dot work" />
              {t('work')}
            </li>
            <li>
              <span className="dot spill" />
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
            copied={copied}
            labels={{
              settings: t('settings'),
              language: t('language'),
              theme: t('theme'),
              themeAuto: t('themeAuto'),
              themeLight: t('themeLight'),
              themeDark: t('themeDark'),
              copyLink: t('copyLink'),
              copied: t('copied'),
            }}
            onLang={setLangAndUrl}
            onTheme={cycleTheme}
            onCopy={copyLink}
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
      </aside>

      {menuOpen ? (
        <button type="button" className="scrim" aria-label="Close" onClick={() => setMenuOpen(false)} />
      ) : null}

      <main className="main">
        <Toolbar
          title={viewTitle()}
          view={view}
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
              pattern={cfg.pattern}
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
              pattern={cfg.pattern}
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
              labels={{
                off: t('off'),
                continuesFrom: t('continuesFrom'),
                schedule: t('schedule'),
                onLine: t('onLine'),
              }}
            />
          ) : null}
        </div>
      </main>
    </div>
  )
}
