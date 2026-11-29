import type { ActiveSeason } from '../lib/season'

/** Tiny calendar / legend marks — not emoji. */
export function SeasonMark({
  season,
  size = 14,
  variant = 'solid',
  className = '',
}: {
  season: ActiveSeason
  size?: number
  variant?: 'solid' | 'outline'
  className?: string
}) {
  const stroke = variant === 'outline' ? 1.35 : 1.6
  const cls = `season-mark season-${season}${className ? ` ${className}` : ''}`

  if (season === 'winter') {
    return (
      <svg className={cls} width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden>
        <path
          d="M8 1.2v13.6M1.2 8h13.6M3.2 3.2l9.6 9.6M12.8 3.2l-9.6 9.6"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeLinecap="round"
        />
        <path
          d="M8 3.2l1.1-1.1M8 3.2l-1.1-1.1M8 12.8l1.1 1.1M8 12.8l-1.1 1.1M3.2 8l-1.1 1.1M3.2 8l-1.1-1.1M12.8 8l1.1 1.1M12.8 8l1.1-1.1"
          stroke="currentColor"
          strokeWidth={stroke * 0.85}
          strokeLinecap="round"
          opacity="0.9"
        />
      </svg>
    )
  }

  if (season === 'spring') {
    return (
      <svg className={cls} width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden>
        <path
          d="M8 13.5c0-4.2 2.2-7.2 5.2-8.4C11.8 2.8 9.6 2 8 2S4.2 2.8 2.8 5.1C5.8 6.3 8 9.3 8 13.5Z"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeLinejoin="round"
          fill={variant === 'solid' ? 'currentColor' : 'none'}
          fillOpacity={variant === 'solid' ? 0.22 : 0}
        />
      </svg>
    )
  }

  if (season === 'summer') {
    return (
      <svg className={cls} width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden>
        <circle cx="8" cy="8" r="2.6" stroke="currentColor" strokeWidth={stroke} fill={variant === 'solid' ? 'currentColor' : 'none'} fillOpacity={0.25} />
        <path
          d="M8 1.5v2.2M8 12.3v2.2M1.5 8h2.2M12.3 8h2.2M3.2 3.2l1.55 1.55M11.25 11.25l1.55 1.55M12.8 3.2l-1.55 1.55M4.75 11.25L3.2 12.8"
          stroke="currentColor"
          strokeWidth={stroke * 0.9}
          strokeLinecap="round"
        />
      </svg>
    )
  }

  // autumn leaf
  return (
    <svg className={cls} width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M8 2.2c3.6 1.2 5.6 3.8 5.4 7.2-1.8.4-3.6-.2-5.4-1.6-1.8 1.4-3.6 2-5.4 1.6C2.4 6 4.4 3.4 8 2.2Z"
        stroke="currentColor"
        strokeWidth={stroke}
        strokeLinejoin="round"
        fill={variant === 'solid' ? 'currentColor' : 'none'}
        fillOpacity={variant === 'solid' ? 0.2 : 0}
      />
      <path d="M8 8.2V14" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" />
    </svg>
  )
}
