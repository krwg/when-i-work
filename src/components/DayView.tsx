import { TreeMark } from './TreeMark'
import { dowLabels } from '../lib/format'
import { formatHm, formatHmRange, formatHourTick } from '../lib/hours'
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
  const { d } = parseYmd(ymd)
  const work = starts.has(ymd)
  // Overnight tail from yesterday — also on the second night of a 2/2 pair
  const spill = starts.has(addDays(ymd, -1))
  const nye = parseYmd(ymd).m === 1 && parseYmd(ymd).d === 1
  const blocks: { from: string; to: string; kind: 'spill' | 'work' }[] = []
  if (spill) blocks.push({ from: '00:00', to: cfg.pattern.end, kind: 'spill' })
  if (work) blocks.push({ from: cfg.pattern.start, to: '24:00', kind: 'work' })

  const today = wallParts(nowMs, cfg.profile.timezone).date
  let nowLine: number | null = null
  if (ymd === today) {
    const w = wallParts(nowMs, cfg.profile.timezone)
    nowLine = (w.hour * 3600 + w.minute * 60 + w.second) / 86400
  }

  let meta = labels.off
  if (spill && work) {
    meta = `${formatHmRange('00:00', cfg.pattern.end, hourMode, lang)} · ${formatHmRange(cfg.pattern.start, cfg.pattern.end, hourMode, lang)}`
  } else if (work) {
    meta = formatHmRange(cfg.pattern.start, cfg.pattern.end, hourMode, lang)
  } else if (spill) {
    meta = `${labels.continuesFrom} ${addDays(ymd, -1)}`
  }

  return (
    <div className="day-panel">
      <div className={`day-summary${work || spill ? ' is-work' : ''}${nye ? ' is-nye' : ''}`}>
        <span className="dow">{dowLabels(lang)[dowMon0(ymd)]}</span>
        <span className="date">
          {d}
          {nye ? (
            <span className="nye-mark inline" title="New Year">
              <TreeMark size={18} />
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
            const labelTo = b.to === '24:00' ? `${formatHm('00:00', hourMode, lang)}+` : formatHm(b.to, hourMode, lang)
            return (
              <div
                key={`${b.kind}-${b.from}-${b.to}`}
                className={`tl-block${b.kind === 'spill' ? ' is-spill-block' : ''}`}
                style={{ left: `${left}%`, width: `${width}%` }}
              >
                {labels.onLine} {formatHm(b.from, hourMode, lang)}–{labelTo}
              </div>
            )
          })}
          {nowLine != null ? (
            <div className="tl-now" style={{ left: `${nowLine * 100}%` }} />
          ) : null}
        </div>
        <div className="timeline-hours">
          {Array.from({ length: 24 }, (_, h) => (
            <span key={h}>{formatHourTick(h, hourMode, lang)}</span>
          ))}
        </div>
      </section>
    </div>
  )
}
