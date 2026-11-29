import { TreeMark } from './TreeMark'
import { dowLabels } from '../lib/format'
import { useIsMobileLayout } from '../hooks/useMediaQuery'
import { formatHmRange, shouldCompactHours } from '../lib/hours'
import type { HourMode, Lang, Shift } from '../lib/types'
import { addDays, dowMon0, parseYmd, weekDates } from '../lib/time'

export function WeekView({
  anchor,
  weekStartsOn,
  lang,
  today,
  selected,
  starts,
  hourMode,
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
  hourMode: HourMode
  offLabel: string
  todayLabel: string
  onSelect: (ymd: string) => void
}) {
  const days = weekDates(anchor, weekStartsOn)
  const labels = dowLabels(lang)
  const mobile = useIsMobileLayout()
  const compact = shouldCompactHours(hourMode, lang, mobile)
  return (
    <div className="week-grid">
      {days.map((ymd) => {
        const shift = starts.get(ymd)
        const prev = starts.get(addDays(ymd, -1))
        const work = Boolean(shift)
        const spill = Boolean(prev)
        const { m, d } = parseYmd(ymd)
        const nye = m === 1 && d === 1
        let meta = offLabel
        if (spill && work && shift && prev) {
          meta = `${formatHmRange('00:00', prev.end, hourMode, lang, { compact })} · ${formatHmRange(shift.start, shift.end, hourMode, lang, { compact })}`
        } else if (work && shift) {
          meta = formatHmRange(shift.start, shift.end, hourMode, lang, { compact })
        } else if (spill && prev) {
          meta = formatHmRange('00:00', prev.end, hourMode, lang, { compact })
        }
        return (
          <button
            key={ymd}
            type="button"
            className={`week-card${work || spill ? ' is-work' : ''}${nye ? ' is-nye' : ''}${ymd === selected ? ' is-selected' : ''}`}
            onClick={() => onSelect(ymd)}
          >
            <span className="dow">
              {labels[dowMon0(ymd)]}
              {ymd === today ? ` · ${todayLabel}` : ''}
            </span>
            <span className="date">
              {d}
              {nye ? (
                <span className="nye-mark inline">
                  <TreeMark size={16} />
                </span>
              ) : null}
            </span>
            <span className="meta">{meta}</span>
          </button>
        )
      })}
    </div>
  )
}
