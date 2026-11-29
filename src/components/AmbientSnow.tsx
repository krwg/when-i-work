import type { CSSProperties } from 'react'
import { createPortal } from 'react-dom'

type Flake = {
  left: number
  size: number
  duration: number
  delay: number
  drift: number
  opacity: number
  spin: number
}

/** Denser field — slightly larger, staggered fall. */
const FLAKES: Flake[] = [
  { left: 3, size: 7, duration: 14, delay: -1, drift: 22, opacity: 0.42, spin: 40 },
  { left: 8, size: 5, duration: 18, delay: -6, drift: -16, opacity: 0.34, spin: -55 },
  { left: 13, size: 8, duration: 12, delay: -3, drift: 18, opacity: 0.38, spin: 70 },
  { left: 19, size: 6, duration: 16, delay: -9, drift: -20, opacity: 0.3, spin: -35 },
  { left: 24, size: 9, duration: 20, delay: -2, drift: 14, opacity: 0.28, spin: 50 },
  { left: 30, size: 5, duration: 13, delay: -11, drift: -12, opacity: 0.4, spin: -60 },
  { left: 35, size: 7, duration: 17, delay: -4, drift: 24, opacity: 0.36, spin: 45 },
  { left: 41, size: 6, duration: 15, delay: -8, drift: -18, opacity: 0.32, spin: -40 },
  { left: 46, size: 8, duration: 19, delay: -0.5, drift: 10, opacity: 0.3, spin: 65 },
  { left: 52, size: 5, duration: 14, delay: -12, drift: -22, opacity: 0.38, spin: -48 },
  { left: 57, size: 7, duration: 16, delay: -5, drift: 16, opacity: 0.34, spin: 38 },
  { left: 63, size: 9, duration: 21, delay: -14, drift: -14, opacity: 0.26, spin: -70 },
  { left: 68, size: 6, duration: 13, delay: -3.5, drift: 20, opacity: 0.36, spin: 55 },
  { left: 74, size: 5, duration: 18, delay: -7, drift: -10, opacity: 0.4, spin: -42 },
  { left: 79, size: 8, duration: 15, delay: -10, drift: 18, opacity: 0.3, spin: 60 },
  { left: 84, size: 6, duration: 17, delay: -1.5, drift: -24, opacity: 0.34, spin: -50 },
  { left: 90, size: 7, duration: 20, delay: -9.5, drift: 12, opacity: 0.28, spin: 44 },
  { left: 95, size: 5, duration: 14, delay: -4.5, drift: -16, opacity: 0.38, spin: -58 },
  { left: 6, size: 6, duration: 22, delay: -15, drift: 8, opacity: 0.24, spin: 30 },
  { left: 28, size: 7, duration: 11, delay: -0.2, drift: -8, opacity: 0.36, spin: -66 },
  { left: 49, size: 5, duration: 23, delay: -17, drift: 15, opacity: 0.22, spin: 52 },
  { left: 71, size: 8, duration: 12, delay: -6.5, drift: -19, opacity: 0.32, spin: -36 },
  { left: 88, size: 6, duration: 19, delay: -13, drift: 11, opacity: 0.28, spin: 48 },
  { left: 15, size: 5, duration: 16, delay: -8.5, drift: -13, opacity: 0.35, spin: -62 },
]

function FlakeMark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M8 1.4v13.2M1.4 8h13.2M3.3 3.3l9.4 9.4M12.7 3.3l-9.4 9.4"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M8 3.4l1-1M8 3.4l-1-1M8 12.6l1 1M8 12.6l-1 1M3.4 8l-1 1M3.4 8l-1-1M12.6 8l1 1M12.6 8l1-1"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
        opacity="0.9"
      />
    </svg>
  )
}

/**
 * Portal snowfall: soft snowflake shapes, denser field.
 * mix-blend-mode keeps flakes quieter over opaque UI panels.
 */
export function AmbientSnow() {
  if (typeof document === 'undefined') return null
  return createPortal(
    <div className="ambient-snow" aria-hidden>
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className="flake"
          style={
            {
              '--left': `${f.left}%`,
              '--size': `${f.size}px`,
              '--dur': `${f.duration}s`,
              '--delay': `${f.delay}s`,
              '--drift': `${f.drift}px`,
              '--op': String(f.opacity),
              '--spin': `${f.spin}deg`,
            } as CSSProperties
          }
        >
          <FlakeMark size={f.size} />
        </span>
      ))}
    </div>,
    document.body,
  )
}
