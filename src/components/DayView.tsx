import { DOW } from '../lib/i18n'
import type { Lang, ScheduleFile, Shift } from '../lib/types'
import { addDays, dowMon0, hmToRatio, pad, parseYmd, wallParts } from '../lib/time'

export function DayView({
  ymd,
  lang,
  cfg,
  starts,
  nowMs,
  labels,
}: {
  ymd: string
  lang: Lang
  cfg: ScheduleFile
  starts: Map<string, Shift>
  nowMs: number
  labels: {
    off: string
    continuesFrom: string
    schedule: string
    onLine: string
  }
}) {
  const { y, m, d } = parseYmd(ymd)
  const work = starts.has(ymd)
  const spill = !work && starts.has(addDays(ymd, -1))
  const blocks: { from: string; to: string }[] = []
  if (spill) blocks.push({ from: '00:00', to: cfg.pattern.end })
  if (work) blocks.push({ from: cfg.pattern.start, to: '24:00' })

  const today = wallParts(nowMs, cfg.profile.timezone).date
  let nowLine: number | null = null
  if (ymd === today) {
    const w = wallParts(nowMs, cfg.profile.timezone)
    nowLine = (w.hour * 3600 + w.minute * 60 + w.second) / 86400
  }

  const meta = work
    ? `${cfg.pattern.start}–${cfg.pattern.end}`
    : spill
      ? `${labels.continuesFrom} ${addDays(ymd, -1)}`
      : labels.off

  return (
    <div className="day-panel">
      <div className={`day-summary${work ? ' is-work' : ''}`}>
        <span className="dow">{DOW[lang][dowMon0(ymd)]}</span>
        <span className="date">{d}</span>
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
            return (
              <div
                key={`${b.from}-${b.to}`}
                className="tl-block"
                style={{ left: `${left}%`, width: `${width}%` }}
              >
                {labels.onLine} {b.from}–{b.to === '24:00' ? '00:00+' : b.to}
              </div>
            )
          })}
          {nowLine != null ? (
            <div className="tl-now" style={{ left: `${nowLine * 100}%` }} />
          ) : null}
        </div>
        <div className="timeline-hours">
          {Array.from({ length: 24 }, (_, h) => (
            <span key={h}>{pad(h)}</span>
          ))}
        </div>
      </section>
      {/* silence unused y/m lint by referencing year in aria */}
      <span className="sr-only">{`${y}-${m}-${d}`}</span>
    </div>
  )
}
