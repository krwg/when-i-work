import { HolidayMark } from './HolidayMark'
import { SeasonMark } from './SeasonMark'
import { dowLabels } from '../lib/format'
import { useIsMobileLayout } from '../hooks/useMediaQuery'
import { formatHm, formatHmRange, shouldCompactHours } from '../lib/hours'
import { holidayForYmd, holidayTitle } from '../lib/holidays'
import type { ActiveSeason } from '../lib/season'
import type { HourMode, Lang, Shift } from '../lib/types'
import { addDays, monthMatrix, parseYmd } from '../lib/time'

export function MonthView({
  year,
  month,
  weekStartsOn,
  lang,
  today,
  selected,
  starts,
  season,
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
  season: ActiveSeason | null
  hourMode: HourMode
  onSelect: (ymd: string) => void
}) {
  const mobile = useIsMobileLayout()
  const days = monthMatrix(year, month, weekStartsOn)
  const labels = dowLabels(lang)
  const compact = shouldCompactHours(hourMode, lang, mobile)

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
          const shift = starts.get(ymd)
          const prev = starts.get(addDays(ymd, -1))
          const work = Boolean(shift)
          const spillOnly = !work && Boolean(prev)
          const holiday = holidayForYmd(ymd)
          const holidayName = holiday ? holidayTitle(holiday, lang) : null
          const classes = [
            'day-cell',
            m !== month ? 'is-outside' : '',
            work ? 'is-work' : '',
            spillOnly ? 'is-spill' : '',
            holiday ? `is-holiday is-holiday-${holiday.mark}` : '',
            ymd === today ? 'is-today' : '',
            ymd === selected ? 'is-selected' : '',
          ]
            .filter(Boolean)
            .join(' ')
          const meta = shift
            ? formatHmRange(shift.start, shift.end, hourMode, lang, { compact })
            : prev
              ? `–${formatHm(prev.end, hourMode, lang, { compact })}`
              : ''
          return (
            <button
              key={ymd}
              type="button"
              className={`${classes} pressable`}
              onClick={() => onSelect(ymd)}
              aria-current={ymd === today ? 'date' : undefined}
              aria-label={holidayName ? `${d}, ${holidayName}` : undefined}
            >
              <span className="day-num">{d}</span>
              {holiday ? (
                <span className={`holiday-mark holiday-${holiday.mark}`} title={holidayName ?? undefined}>
                  <HolidayMark mark={holiday.mark} size={15} />
                </span>
              ) : null}
              {work ? (
                season ? (
                  <span className="work-mark">
                    <SeasonMark season={season} size={13} variant="solid" />
                  </span>
                ) : (
                  <span className="work-pill" aria-hidden />
                )
              ) : null}
              {spillOnly && season ? (
                <span className="work-mark is-spill-mark">
                  <SeasonMark season={season} size={11} variant="outline" />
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
