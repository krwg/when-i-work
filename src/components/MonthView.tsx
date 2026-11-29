import { Snowflake } from './Snowflake'
import { dowLabels } from '../lib/format'
import type { Lang } from '../lib/types'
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
          const spill = !work && starts.has(addDays(ymd, -1))
          const classes = [
            'day-cell',
            m !== month ? 'is-outside' : '',
            work ? 'is-work' : '',
            spill ? 'is-spill' : '',
            ymd === today ? 'is-today' : '',
            ymd === selected ? 'is-selected' : '',
          ]
            .filter(Boolean)
            .join(' ')
          const meta = work ? `${pattern.start}–${pattern.end}` : spill ? `–${pattern.end}` : ''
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
              {spill && winter ? (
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
