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
  const fill = variant === 'solid' ? 'currentColor' : 'none'
  const fillOp = variant === 'solid' ? 0.22 : 0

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
    // Five-petal blossom
    return (
      <svg className={cls} width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden>
        <path
          d="M8 2.2c.9 1.4 2.4 2 3.8 1.6-.2 1.5.6 3 1.9 3.6-1.3.7-1.9 2.2-1.7 3.7-1.5-.3-3 .4-3.9 1.7-.9-1.3-2.4-2-3.9-1.7.2-1.5-.4-3-1.7-3.7 1.3-.6 2.1-2.1 1.9-3.6 1.4.4 2.9-.2 3.8-1.6Z"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeLinejoin="round"
          fill={fill}
          fillOpacity={fillOp}
        />
        <circle cx="8" cy="8" r="1.35" fill="currentColor" fillOpacity={variant === 'solid' ? 0.55 : 0.25} />
      </svg>
    )
  }

  if (season === 'summer') {
    return (
      <svg className={cls} width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden>
        <circle
          cx="8"
          cy="8"
          r="2.6"
          stroke="currentColor"
          strokeWidth={stroke}
          fill={fill}
          fillOpacity={variant === 'solid' ? 0.25 : 0}
        />
        <path
          d="M8 1.5v2.2M8 12.3v2.2M1.5 8h2.2M12.3 8h2.2M3.2 3.2l1.55 1.55M11.25 11.25l1.55 1.55M12.8 3.2l-1.55 1.55M4.75 11.25L3.2 12.8"
          stroke="currentColor"
          strokeWidth={stroke * 0.9}
          strokeLinecap="round"
        />
      </svg>
    )
  }

  // Maple leaf
  return (
    <svg className={cls} width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M8 1.4c.35 1.1 1.1 1.7 2.15 1.85.15-.95.7-1.7 1.55-2.05-.05 1.15.45 2.1 1.4 2.65.55-.55 1.25-.75 2.05-.55-.55.95-.45 2 .15 2.85-.85.15-1.5.7-1.85 1.55.95.35 1.55 1.1 1.7 2.05-.9-.2-1.7.15-2.25.95.7.55 1 1.4.85 2.3-.85-.45-1.75-.35-2.5.25L8 14.6l-.25-.56c-.75-.6-1.65-.7-2.5-.25-.15-.9.15-1.75.85-2.3-.55-.8-1.35-1.15-2.25-.95.15-.95.75-1.7 1.7-2.05-.35-.85-1-1.4-1.85-1.55.6-.85.7-1.9.15-2.85.8-.2 1.5 0 2.05.55.95-.55 1.45-1.5 1.4-2.65.85.35 1.4 1.1 1.55 2.05C6.9 3.1 7.65 2.5 8 1.4Z"
        stroke="currentColor"
        strokeWidth={stroke * 0.85}
        strokeLinejoin="round"
        fill={fill}
        fillOpacity={fillOp}
      />
      <path d="M8 8.8V14.4" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" />
    </svg>
  )
}
