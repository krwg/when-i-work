import { memo } from 'react'
import { Hint } from './Hint'
import { useNow } from '../hooks/useNow'
import { computeStatus, formatMs } from '../lib/schedule'
import type { Shift } from '../lib/types'

type Props = {
  shifts: Shift[]
  formatDay: (ymd: string) => string
  labels: {
    now: string
    working: string
    notWorking: string
    untilEnd: string
    untilNext: string
    noShift: string
    statusHint: string
  }
}

/** Owns the high-frequency clock so the calendar grid does not re-render every tick. */
export const StatusCard = memo(function StatusCard({ shifts, formatDay, labels }: Props) {
  const now = useNow(48)
  const status = computeStatus(shifts, now, formatDay, {
    untilEnd: labels.untilEnd,
    untilNext: labels.untilNext,
    noShift: labels.noShift,
  })
  const title = status.titleKey === 'working' ? labels.working : labels.notWorking
  const pct = status.progress == null ? null : Math.round(status.progress * 100)

  return (
    <section
      className={`status-card state-${status.state}`}
      aria-live="polite"
      aria-atomic="true"
    >
      <div className="status-top">
        <p className="status-label">{labels.now}</p>
        <Hint text={status.hint} label={labels.statusHint} />
      </div>
      <p className="status-title">{title}</p>
      <p className="status-timer">{formatMs(status.remainMs)}</p>
      {pct != null ? (
        <div
          className="status-battery"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          aria-label={`${pct}%`}
        >
          <div className="status-battery-fill" style={{ width: `${pct}%` }} />
        </div>
      ) : (
        <div className="status-battery is-idle" aria-hidden>
          <div className="status-battery-fill" style={{ width: '0%' }} />
        </div>
      )}
    </section>
  )
})
