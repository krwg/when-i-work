import { useEffect, useRef, useState } from 'react'
import type { HourMode, Lang, SeasonMode, ThemeMode } from '../lib/types'

export function SettingsMenu({
  lang,
  themeMode,
  seasonMode,
  hourMode,
  copied,
  copiedIcs,
  labels,
  onLang,
  onTheme,
  onSeason,
  onHours,
  onCopy,
  onCopyIcs,
  onExportIcs,
}: {
  lang: Lang
  themeMode: ThemeMode
  seasonMode: SeasonMode
  hourMode: HourMode
  copied: boolean
  copiedIcs: boolean
  labels: {
    settings: string
    language: string
    theme: string
    themeAuto: string
    themeLight: string
    themeDark: string
    season: string
    seasonAuto: string
    seasonSpring: string
    seasonSummer: string
    seasonAutumn: string
    seasonWinter: string
    seasonOff: string
    hours: string
    hoursAuto: string
    hours12: string
    hours24: string
    copyLink: string
    copied: string
    copyIcs: string
    copiedIcs: string
    exportIcs: string
  }
  onLang: (lang: Lang) => void
  onTheme: () => void
  onSeason: () => void
  onHours: () => void
  onCopy: () => void
  onCopyIcs: () => void
  onExportIcs: () => void
}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const themeLabel =
    themeMode === 'auto' ? labels.themeAuto : themeMode === 'light' ? labels.themeLight : labels.themeDark
  const seasonLabel =
    seasonMode === 'auto'
      ? labels.seasonAuto
      : seasonMode === 'spring'
        ? labels.seasonSpring
        : seasonMode === 'summer'
          ? labels.seasonSummer
          : seasonMode === 'autumn'
            ? labels.seasonAutumn
            : seasonMode === 'winter'
              ? labels.seasonWinter
              : labels.seasonOff
  const hoursLabel =
    hourMode === 'auto' ? labels.hoursAuto : hourMode === 'h12' ? labels.hours12 : labels.hours24

  return (
    <div className={`settings-menu${open ? ' is-open' : ''}`} ref={rootRef}>
      <button
        type="button"
        className="settings-trigger pressable"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((v) => !v)}
      >
        {labels.settings}
        <span aria-hidden>▾</span>
      </button>
      {open ? (
        <div className="settings-panel" role="menu">
          <button
            type="button"
            role="menuitem"
            className="pressable"
            onClick={() => {
              onLang(lang === 'ru' ? 'en' : 'ru')
            }}
          >
            <span>{labels.language}</span>
            <strong>{lang.toUpperCase()}</strong>
          </button>
          <button
            type="button"
            role="menuitem"
            className="pressable"
            onClick={() => {
              onTheme()
            }}
          >
            <span>{labels.theme}</span>
            <strong>{themeLabel}</strong>
          </button>
          <button
            type="button"
            role="menuitem"
            className="pressable"
            onClick={() => {
              onSeason()
            }}
          >
            <span>{labels.season}</span>
            <strong>{seasonLabel}</strong>
          </button>
          <button
            type="button"
            role="menuitem"
            className="pressable"
            onClick={() => {
              onHours()
            }}
          >
            <span>{labels.hours}</span>
            <strong>{hoursLabel}</strong>
          </button>
          <button
            type="button"
            role="menuitem"
            className="pressable"
            onClick={() => {
              onCopy()
            }}
          >
            <span>{copied ? labels.copied : labels.copyLink}</span>
          </button>
          <button
            type="button"
            role="menuitem"
            className="pressable"
            onClick={() => {
              onCopyIcs()
            }}
          >
            <span>{copiedIcs ? labels.copiedIcs : labels.copyIcs}</span>
          </button>
          <button
            type="button"
            role="menuitem"
            className="pressable"
            onClick={() => {
              onExportIcs()
              setOpen(false)
            }}
          >
            <span>{labels.exportIcs}</span>
          </button>
        </div>
      ) : null}
    </div>
  )
}
