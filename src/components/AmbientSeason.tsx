import type { CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import type { ActiveSeason } from '../lib/season'
import { SeasonMark } from './SeasonMark'

type Particle = {
  left: number
  top?: number
  size: number
  duration: number
  delay: number
  drift: number
  opacity: number
  spin: number
}

/** Winter: dense falling snow. */
const WINTER: Particle[] = [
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

/** Autumn: maple leaves falling. */
const AUTUMN: Particle[] = [
  { left: 6, size: 14, duration: 14, delay: -1, drift: 36, opacity: 0.55, spin: 80 },
  { left: 18, size: 12, duration: 16, delay: -5, drift: -28, opacity: 0.48, spin: -70 },
  { left: 30, size: 15, duration: 13, delay: -2, drift: 22, opacity: 0.52, spin: 55 },
  { left: 42, size: 11, duration: 17, delay: -8, drift: -32, opacity: 0.44, spin: -90 },
  { left: 54, size: 14, duration: 15, delay: -3, drift: 26, opacity: 0.5, spin: 65 },
  { left: 66, size: 12, duration: 14, delay: -9, drift: -18, opacity: 0.46, spin: -50 },
  { left: 78, size: 15, duration: 16, delay: -0.5, drift: 30, opacity: 0.5, spin: 75 },
  { left: 90, size: 11, duration: 18, delay: -11, drift: -24, opacity: 0.42, spin: -60 },
  { left: 12, size: 13, duration: 15, delay: -6, drift: 14, opacity: 0.48, spin: 40 },
  { left: 48, size: 14, duration: 12, delay: -4, drift: -20, opacity: 0.52, spin: -85 },
  { left: 72, size: 12, duration: 17, delay: -12, drift: 28, opacity: 0.44, spin: 48 },
  { left: 84, size: 13, duration: 14, delay: -7, drift: -16, opacity: 0.48, spin: -42 },
]

/**
 * Spring / summer: fixed positions, soft pulse only (no fall).
 * `top` is % from top of viewport.
 */
const SPRING: Particle[] = [
  { left: 8, top: 12, size: 14, duration: 7, delay: -1, drift: 0, opacity: 0.38, spin: -12 },
  { left: 22, top: 28, size: 11, duration: 8, delay: -3, drift: 0, opacity: 0.32, spin: 8 },
  { left: 40, top: 16, size: 13, duration: 6.5, delay: -0.5, drift: 0, opacity: 0.36, spin: -6 },
  { left: 58, top: 34, size: 12, duration: 7.5, delay: -4, drift: 0, opacity: 0.3, spin: 14 },
  { left: 74, top: 18, size: 14, duration: 8.2, delay: -2, drift: 0, opacity: 0.34, spin: -10 },
  { left: 88, top: 40, size: 11, duration: 7.2, delay: -5, drift: 0, opacity: 0.28, spin: 6 },
  { left: 14, top: 58, size: 12, duration: 9, delay: -1.5, drift: 0, opacity: 0.3, spin: -8 },
  { left: 48, top: 62, size: 13, duration: 7.8, delay: -3.5, drift: 0, opacity: 0.34, spin: 10 },
  { left: 82, top: 70, size: 11, duration: 8.5, delay: -6, drift: 0, opacity: 0.28, spin: -14 },
]

const SUMMER: Particle[] = [
  { left: 10, top: 14, size: 15, duration: 8, delay: -1, drift: 0, opacity: 0.4, spin: 0 },
  { left: 28, top: 32, size: 12, duration: 9, delay: -3, drift: 0, opacity: 0.34, spin: 0 },
  { left: 46, top: 12, size: 14, duration: 7.5, delay: -0.8, drift: 0, opacity: 0.38, spin: 0 },
  { left: 64, top: 36, size: 13, duration: 8.5, delay: -4, drift: 0, opacity: 0.32, spin: 0 },
  { left: 80, top: 20, size: 15, duration: 9.2, delay: -2, drift: 0, opacity: 0.36, spin: 0 },
  { left: 18, top: 55, size: 12, duration: 8, delay: -5, drift: 0, opacity: 0.3, spin: 0 },
  { left: 52, top: 64, size: 14, duration: 7.8, delay: -1.2, drift: 0, opacity: 0.34, spin: 0 },
  { left: 86, top: 58, size: 12, duration: 9, delay: -6, drift: 0, opacity: 0.3, spin: 0 },
]

function particlesFor(season: ActiveSeason): Particle[] {
  if (season === 'winter') return WINTER
  if (season === 'autumn') return AUTUMN
  if (season === 'spring') return SPRING
  return SUMMER
}

function motionClass(season: ActiveSeason) {
  if (season === 'winter' || season === 'autumn') return 'is-fall'
  return 'is-float'
}

export function AmbientSeason({ season }: { season: ActiveSeason }) {
  if (typeof document === 'undefined') return null
  const particles = particlesFor(season)
  return createPortal(
    <div className={`ambient-season ambient-${season} ${motionClass(season)}`} aria-hidden>
      {particles.map((f, i) => (
        <span
          key={i}
          className="flake"
          style={
            {
              '--left': `${f.left}%`,
              '--top': f.top != null ? `${f.top}%` : undefined,
              '--size': `${f.size}px`,
              '--dur': `${f.duration}s`,
              '--delay': `${f.delay}s`,
              '--drift': `${f.drift}px`,
              '--op': String(f.opacity),
              '--spin': `${f.spin}deg`,
            } as CSSProperties
          }
        >
          <SeasonMark season={season} size={f.size} />
        </span>
      ))}
    </div>,
    document.body,
  )
}

/** @deprecated use AmbientSeason */
export function AmbientSnow() {
  return <AmbientSeason season="winter" />
}
