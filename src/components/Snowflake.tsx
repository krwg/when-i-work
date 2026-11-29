import { SeasonMark } from './SeasonMark'

/** @deprecated prefer SeasonMark — kept for older call sites */
export function Snowflake({
  className = '',
  size = 14,
  variant = 'solid',
}: {
  className?: string
  size?: number
  variant?: 'solid' | 'outline'
}) {
  return <SeasonMark season="winter" size={size} variant={variant} className={className} />
}
