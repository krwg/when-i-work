import { Snowflake } from './Snowflake'
import { dowLabels } from '../lib/format'
import { formatHm, formatHmRange } from '../lib/hours'
import type { HourMode, Lang } from '../lib/types'
import { addDays, monthMatrix, parseYmd } from '../lib/time'
import type { Shift } from '../lib/types'

export function MonthView({
  year,
  month,
  weekStartsOn,
  lang,
  today,
  selected,
  starts,
  pattern,
  winter,
  hourMode,
  onSelect,
}: {
  year: number
  month: number
  weekStartsOn: 0 | 1
  lang: Lang
  today: string
  selected: string
  starts: Map<string, Shift>
  pattern: { start: string; end: string }
  winter: boolean
  hourMode: HourMode
  onSelect: (ymd: string) => void
}) {
  const days = monthMatrix(year, month, weekStartsOn)
  const labels = dowLabels(lang)

  return (
    <div className="month-wrap">
      <div className="weekday-row">
        {labels.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="month-grid" role="grid">
        {days.map((ymd) => {
          const { m, d } = parseYmd(ymd)
          const work = starts.has(ymd)
          const spillOnly = !work && starts.has(addDays(ymd, -1))
          const classes = [
            'day-cell',
            m !== month ? 'is-outside' : '',
            work ? 'is-work' : '',
            spillOnly ? 'is-spill' : '',
            ymd === today ? 'is-today' : '',
            ymd === selected ? 'is-selected' : '',
          ]
            .filter(Boolean)
            .join(' ')
          const meta = work
            ? formatHmRange(pattern.start, pattern.end, hourMode, lang)
            : spillOnly
              ? `–${formatHm(pattern.end, hourMode, lang)}`
              : ''
          return (
            <button
              key={ymd}
              type="button"
              className={`${classes} pressable`}
              onClick={() => onSelect(ymd)}
              aria-current={ymd === today ? 'date' : undefined}
            >
              <span className="day-num">{d}</span>
              {work ? (
                winter ? (
                  <span className="work-mark">
                    <Snowflake size={13} variant="solid" />
                  </span>
                ) : (
                  <span className="work-pill" aria-hidden />
                )
              ) : null}
              {spillOnly && winter ? (
                <span className="work-mark is-spill-mark">
                  <Snowflake size={11} variant="outline" />
                </span>
              ) : null}
              {meta ? <span className="cell-meta">{meta}</span> : null}
            </button>
          )
        })}
      </div>
    </div>
  )
}
