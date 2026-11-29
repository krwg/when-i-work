import { dowLabels } from '../lib/format'
import type { Lang, Shift } from '../lib/types'
import { addDays, dowMon0, parseYmd, weekDates } from '../lib/time'

export function WeekView({
  anchor,
  weekStartsOn,
  lang,
  today,
  selected,
  starts,
  pattern,
  offLabel,
  todayLabel,
  onSelect,
}: {
  anchor: string
  weekStartsOn: 0 | 1
  lang: Lang
  today: string
  selected: string
  starts: Map<string, Shift>
  pattern: { start: string; end: string }
  offLabel: string
  todayLabel: string
  onSelect: (ymd: string) => void
}) {
  const days = weekDates(anchor, weekStartsOn)
  const labels = dowLabels(lang)
  return (
    <div className="week-grid">
      {days.map((ymd) => {
        const work = starts.has(ymd)
        const spill = !work && starts.has(addDays(ymd, -1))
        const { d } = parseYmd(ymd)
        const meta = work
          ? `${pattern.start}–${pattern.end}`
          : spill
            ? `00:00–${pattern.end}`
            : offLabel
        return (
          <button
            key={ymd}
            type="button"
            className={`week-card${work ? ' is-work' : ''}${ymd === selected ? ' is-selected' : ''}`}
            onClick={() => onSelect(ymd)}
          >
            <span className="dow">
              {labels[dowMon0(ymd)]}
              {ymd === today ? ` · ${todayLabel}` : ''}
            </span>
            <span className="date">{d}</span>
            <span className="meta">{meta}</span>
          </button>
        )
      })}
    </div>
  )
}
