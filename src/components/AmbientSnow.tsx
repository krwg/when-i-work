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

/** Visible snowflake field — larger, denser, readable on dark UI. */
const FLAKES: Flake[] = [
  { left: 2, size: 12, duration: 11, delay: -1, drift: 28, opacity: 0.72, spin: 50 },
  { left: 7, size: 9, duration: 14, delay: -5, drift: -20, opacity: 0.58, spin: -60 },
  { left: 12, size: 14, duration: 10, delay: -2, drift: 22, opacity: 0.65, spin: 75 },
  { left: 17, size: 10, duration: 13, delay: -8, drift: -26, opacity: 0.55, spin: -40 },
  { left: 22, size: 13, duration: 15, delay: -3, drift: 18, opacity: 0.6, spin: 55 },
  { left: 28, size: 9, duration: 11, delay: -9, drift: -14, opacity: 0.7, spin: -70 },
  { left: 33, size: 12, duration: 12, delay: -4, drift: 30, opacity: 0.62, spin: 45 },
  { left: 38, size: 10, duration: 14, delay: -7, drift: -22, opacity: 0.58, spin: -48 },
  { left: 44, size: 14, duration: 10, delay: -0.5, drift: 16, opacity: 0.68, spin: 65 },
  { left: 49, size: 9, duration: 13, delay: -11, drift: -28, opacity: 0.55, spin: -52 },
  { left: 54, size: 12, duration: 11, delay: -3.5, drift: 20, opacity: 0.64, spin: 42 },
  { left: 59, size: 15, duration: 16, delay: -12, drift: -18, opacity: 0.5, spin: -75 },
  { left: 65, size: 10, duration: 12, delay: -2.5, drift: 24, opacity: 0.66, spin: 58 },
  { left: 70, size: 9, duration: 14, delay: -6, drift: -12, opacity: 0.7, spin: -44 },
  { left: 75, size: 13, duration: 11, delay: -9.5, drift: 26, opacity: 0.58, spin: 62 },
  { left: 80, size: 10, duration: 13, delay: -1.5, drift: -30, opacity: 0.62, spin: -56 },
  { left: 85, size: 12, duration: 15, delay: -8.5, drift: 14, opacity: 0.54, spin: 48 },
  { left: 91, size: 9, duration: 12, delay: -4.5, drift: -20, opacity: 0.68, spin: -64 },
  { left: 96, size: 11, duration: 14, delay: -10, drift: 18, opacity: 0.56, spin: 70 },
  { left: 5, size: 10, duration: 17, delay: -14, drift: 10, opacity: 0.48, spin: 35 },
  { left: 25, size: 12, duration: 9, delay: -0.2, drift: -10, opacity: 0.7, spin: -68 },
  { left: 47, size: 9, duration: 18, delay: -15, drift: 20, opacity: 0.45, spin: 52 },
  { left: 68, size: 13, duration: 10, delay: -5.5, drift: -24, opacity: 0.6, spin: -38 },
  { left: 88, size: 10, duration: 13, delay: -12, drift: 12, opacity: 0.55, spin: 46 },
  { left: 15, size: 11, duration: 12, delay: -7.5, drift: -16, opacity: 0.64, spin: -58 },
  { left: 36, size: 14, duration: 11, delay: -1.2, drift: 22, opacity: 0.6, spin: 72 },
  { left: 62, size: 9, duration: 14, delay: -13, drift: -14, opacity: 0.58, spin: -50 },
  { left: 82, size: 12, duration: 10, delay: -3.8, drift: 28, opacity: 0.66, spin: 40 },
]

function FlakeMark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M8 1.2v13.6M1.2 8h13.6M3.2 3.2l9.6 9.6M12.8 3.2l-9.6 9.6"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
      />
      <path
        d="M8 3.2l1.15-1.15M8 3.2l-1.15-1.15M8 12.8l1.15 1.15M8 12.8l-1.15 1.15M3.2 8l-1.15 1.15M3.2 8l-1.15-1.15M12.8 8l1.15 1.15M12.8 8l1.15-1.15"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  )
}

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
