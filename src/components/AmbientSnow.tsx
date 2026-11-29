import type { CSSProperties } from 'react'
import { createPortal } from 'react-dom'

type Flake = {
  left: number
  size: number
  duration: number
  delay: number
  drift: number
  opacity: number
}

/** Deterministic flake field — same on every mount, no layout side-effects. */
const FLAKES: Flake[] = [
  { left: 4, size: 2, duration: 16, delay: -2, drift: 18, opacity: 0.35 },
  { left: 11, size: 3, duration: 20, delay: -7, drift: -14, opacity: 0.28 },
  { left: 17, size: 2, duration: 14, delay: -4, drift: 22, opacity: 0.4 },
  { left: 24, size: 4, duration: 22, delay: -11, drift: -10, opacity: 0.22 },
  { left: 31, size: 2, duration: 17, delay: -1, drift: 16, opacity: 0.32 },
  { left: 38, size: 3, duration: 19, delay: -9, drift: -20, opacity: 0.3 },
  { left: 45, size: 2, duration: 15, delay: -5, drift: 12, opacity: 0.38 },
  { left: 52, size: 3, duration: 21, delay: -13, drift: -16, opacity: 0.26 },
  { left: 59, size: 2, duration: 18, delay: -3, drift: 24, opacity: 0.34 },
  { left: 66, size: 4, duration: 24, delay: -8, drift: -12, opacity: 0.2 },
  { left: 73, size: 2, duration: 16, delay: -6, drift: 14, opacity: 0.36 },
  { left: 80, size: 3, duration: 20, delay: -14, drift: -22, opacity: 0.28 },
  { left: 87, size: 2, duration: 17, delay: -2.5, drift: 10, opacity: 0.33 },
  { left: 93, size: 3, duration: 23, delay: -10, drift: -18, opacity: 0.24 },
  { left: 8, size: 2, duration: 25, delay: -16, drift: 8, opacity: 0.22 },
  { left: 48, size: 3, duration: 13, delay: -0.5, drift: -8, opacity: 0.3 },
  { left: 70, size: 2, duration: 26, delay: -18, drift: 20, opacity: 0.2 },
  { left: 28, size: 3, duration: 18, delay: -12, drift: -15, opacity: 0.27 },
]

/**
 * Portal to body so snowfall never fights app grid / fixed menu stacking.
 * pointer-events: none; under chrome (menu/fab/sidebar), over page content.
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
            } as CSSProperties
          }
        />
      ))}
    </div>,
    document.body,
  )
}
