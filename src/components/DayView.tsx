import { HolidayMark } from './HolidayMark'
import { dowLabels } from '../lib/format'
import { useIsMobileLayout } from '../hooks/useMediaQuery'
import { formatHmRange, formatHourTick, shouldCompactHours } from '../lib/hours'
import { holidayForYmd, holidayTitle } from '../lib/holidays'
import { useNow } from '../hooks/useNow'
import type { HourMode, Lang, ScheduleFile, Shift } from '../lib/types'
import { addDays, dowMon0, hmToRatio, parseYmd, wallParts } from '../lib/time'

export function DayView({
  ymd,
  lang,
  cfg,
  starts,
  hourMode,
  labels,
}: {
  ymd: string
  lang: Lang
  cfg: ScheduleFile
  starts: Map<string, Shift>
  hourMode: HourMode
  labels: {
    off: string
    continuesFrom: string
    schedule: string
    onLine: string
  }
}) {
  const nowMs = useNow(1000)
  const parsed = parseYmd(ymd)
  const { d } = parsed
  const shift = starts.get(ymd)
  const prev = starts.get(addDays(ymd, -1))
  const work = Boolean(shift)
  // Overnight tail from yesterday — also on the second night of a 2/2 pair
  const spill = Boolean(prev)
  const holiday = holidayForYmd(ymd)
  const holidayName = holiday ? holidayTitle(holiday, lang) : null
  const mobile = useIsMobileLayout()
  const compact = shouldCompactHours(hourMode, lang, mobile)
  const blocks: { from: string; to: string; kind: 'spill' | 'work' }[] = []
  if (prev) blocks.push({ from: '00:00', to: prev.end, kind: 'spill' })
  if (shift) blocks.push({ from: shift.start, to: '24:00', kind: 'work' })

  const today = wallParts(nowMs, cfg.profile.timezone).date
  let nowLine: number | null = null
  if (ymd === today) {
    const w = wallParts(nowMs, cfg.profile.timezone)
    nowLine = (w.hour * 3600 + w.minute * 60 + w.second) / 86400
  }

  let meta = labels.off
  if (spill && work && shift && prev) {
    meta = `${formatHmRange('00:00', prev.end, hourMode, lang, { compact })} · ${formatHmRange(shift.start, shift.end, hourMode, lang, { compact })}`
  } else if (work && shift) {
    meta = formatHmRange(shift.start, shift.end, hourMode, lang, { compact })
  } else if (spill) {
    meta = `${labels.continuesFrom} ${addDays(ymd, -1)}`
  }

  return (
    <div className="day-panel">
      <div className={`day-summary${work || spill ? ' is-work' : ''}${holiday ? ` is-holiday is-holiday-${holiday.mark}` : ''}`}>
        <span className="dow">{dowLabels(lang)[dowMon0(ymd)]}</span>
        <span className="date">
          {d}
          {holiday ? (
            <span className={`holiday-mark holiday-${holiday.mark} inline`} title={holidayName ?? undefined}>
              <HolidayMark mark={holiday.mark} size={18} />
            </span>
          ) : null}
        </span>
        <span className="meta">{meta}</span>
      </div>
      <section className="timeline">
        <div className="timeline-head">
          <h3>{labels.schedule}</h3>
          <span>{cfg.profile.timezoneLabel}</span>
        </div>
        <div className="timeline-track">
          {blocks.map((b) => {
            const left = hmToRatio(b.from) * 100
            const width = Math.max(0.8, hmToRatio(b.to) * 100 - left)
            const timeLabel =
              b.to === '24:00'
                ? formatHmRange(b.from, '24:00', hourMode, lang, { compact })
                : formatHmRange(b.from, b.to, hourMode, lang, { compact })
            const fullLabel = `${labels.onLine} ${timeLabel}`
            return (
              <div
                key={`${b.kind}-${b.from}-${b.to}`}
                className={`tl-block${b.kind === 'spill' ? ' is-spill-block' : ''}`}
                style={{ left: `${left}%`, width: `${width}%` }}
                title={fullLabel}
              >
                <span className="tl-block-status">{labels.onLine}</span>
                <span className="tl-block-time">{timeLabel}</span>
              </div>
            )
          })}
          {nowLine != null ? (
            <div className="tl-now" style={{ left: `${nowLine * 100}%` }} />
          ) : null}
        </div>
        <div className={`timeline-hours${compact ? ' is-12h' : ''}`}>
          {Array.from({ length: 24 }, (_, h) => (
            <span key={h} className={compact && h % 3 !== 0 ? 'is-minor' : undefined}>
              {compact && h % 3 !== 0 ? '' : formatHourTick(h, hourMode, lang, { compact })}
            </span>
          ))}
        </div>
      </section>
    </div>
  )
}
