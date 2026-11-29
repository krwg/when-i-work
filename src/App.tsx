import { useCallback, useEffect, useMemo, useState } from 'react'
import scheduleJson from './data/schedule.json'
import { Avatar } from './components/Avatar'
import { DayView } from './components/DayView'
import { MonthView } from './components/MonthView'
import { StatusCard } from './components/StatusCard'
import { Toolbar } from './components/Toolbar'
import { WeekView } from './components/WeekView'
import { useNow } from './hooks/useNow'
import { useTheme } from './hooks/useTheme'
import { capitalize, detectLang, I18N, MONTHS, MONTHS_GEN, type I18nKey } from './lib/i18n'
import { githubProfileUrl } from './lib/github'
import {
  buildShifts,
  computeStatus,
  indexStarts,
  nextShift,
  todayInZone,
} from './lib/schedule'
import { addDays, parseYmd, weekDates } from './lib/time'
import type { Lang, ScheduleFile, ViewMode } from './lib/types'

const cfg = scheduleJson as ScheduleFile

export default function App() {
  const now = useNow(48)
  const { mode: themeMode, cycle: cycleTheme } = useTheme()
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const [view, setView] = useState<ViewMode>('month')
  const [selected, setSelected] = useState(() => todayInZone(cfg))
  const [copied, setCopied] = useState(false)

  const t = useCallback((key: I18nKey) => I18N[lang][key], [lang])

  const shifts = useMemo(() => buildShifts(cfg), [])
  const starts = useMemo(() => indexStarts(shifts), [shifts])
  const today = todayInZone(cfg, now)
  const cursor = parseYmd(selected)

  const formatDay = useCallback(
    (ymd: string) => {
      const { y, m, d } = parseYmd(ymd)
      const nowY = parseYmd(today).y
      if (lang === 'ru') {
        const base = `${d} ${MONTHS_GEN.ru[m - 1]}`
        return y === nowY ? base : `${base} ${y}`
      }
      const base = `${MONTHS_GEN.en[m - 1]} ${d}`
      return y === nowY ? base : `${base}, ${y}`
    },
    [lang, today],
  )

  const status = useMemo(
    () =>
      computeStatus(shifts, now, formatDay, {
        untilEnd: t('untilEnd'),
        untilNext: t('untilNext'),
        noShift: t('noShift'),
      }),
    [shifts, now, formatDay, t],
  )

  const upcoming = useMemo(() => shifts.filter((s) => s.startMs > now).slice(0, 4), [shifts, now])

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
    const headline = typeof cfg.profile.headline === 'string' ? cfg.profile.headline : cfg.profile.headline[lang]
    document.title = `${status.state === 'on' ? t('working') : t('notWorking')} · ${cfg.profile.name}`
    const meta = document.querySelector('meta[name="description"]')
    if (meta) meta.setAttribute('content', `${headline} — ${cfg.profile.name}`)
  }, [lang, status.state, t])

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

  function viewTitle() {
    if (view === 'month') {
      return `${capitalize(MONTHS[lang][cursor.m - 1])} ${cursor.y}`
    }
    if (view === 'week') {
      const days = weekDates(selected, cfg.settings.weekStartsOn)
      return `${t('weekOf')} ${formatDay(days[0])} – ${formatDay(days[6])}`
    }
    if (lang === 'ru') return `${cursor.d} ${MONTHS_GEN.ru[cursor.m - 1]} ${cursor.y}`
    return `${MONTHS.en[cursor.m - 1]} ${cursor.d}, ${cursor.y}`
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      /* ignore */
    }
  }

  const headline =
    typeof cfg.profile.headline === 'string' ? cfg.profile.headline : cfg.profile.headline[lang]

  const next = nextShift(shifts, now)

  return (
    <div className="app">
      <aside className="sidebar">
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
            <a className="brand-handle" href={githubProfileUrl(cfg.profile.github)} target="_blank" rel="noreferrer">
              @{cfg.profile.github}
            </a>
          </div>
        </div>

        <StatusCard status={status} nowLabel={t('now')} title={t(status.titleKey)} />

        <section className="side-block">
          <h2 className="side-title">{t('upcoming')}</h2>
          <ul className="upcoming-list">
            {upcoming.length ? (
              upcoming.map((s) => (
                <li key={s.date + s.start}>
                  <button type="button" onClick={() => { setSelected(s.date); setView('day') }}>
                    <strong>{formatDay(s.date)}</strong>
                    <span>
                      {s.start}–{s.end}
                    </span>
                  </button>
                </li>
              ))
            ) : (
              <li>
                <strong>{t('noShift')}</strong>
                <span>—</span>
              </li>
            )}
          </ul>
        </section>

        <section className="side-block">
          <h2 className="side-title">{t('legend')}</h2>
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
          <p className="tip">{t('tip')}</p>
        </section>

        <div className="side-controls">
          <button
            type="button"
            className="chip"
            onClick={() => setLang((l) => (l === 'ru' ? 'en' : 'ru'))}
          >
            {lang.toUpperCase()}
          </button>
          <button type="button" className="chip" onClick={cycleTheme}>
            {themeMode === 'auto' ? t('themeAuto') : themeMode === 'light' ? t('themeLight') : t('themeDark')}
          </button>
          <button type="button" className="chip" onClick={copyLink}>
            {copied ? t('copied') : t('copyLink')}
          </button>
        </div>

        <p className="tz-note">
          {cfg.profile.timezoneLabel}
          {next && status.state === 'off' ? (
            <>
              <br />
              {t('untilNext')}: {formatDay(next.date)} {next.start}
            </>
          ) : null}
        </p>
      </aside>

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
              nowMs={now}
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
