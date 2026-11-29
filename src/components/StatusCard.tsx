import { formatMs } from '../lib/schedule'
import type { StatusSnapshot } from '../lib/types'

export function StatusCard({
  status,
  nowLabel,
  title,
}: {
  status: StatusSnapshot
  nowLabel: string
  title: string
}) {
  return (
    <section className={`status-card state-${status.state}`} aria-live="polite">
      <p className="status-label">{nowLabel}</p>
      <p className="status-title">{title}</p>
      <p className="status-timer" aria-label={formatMs(status.remainMs)}>
        {formatMs(status.remainMs)}
      </p>
      <p className="status-sub">{status.sub}</p>
      {status.state === 'on' ? <span className="status-pulse" aria-hidden /> : null}
    </section>
  )
}
