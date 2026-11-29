import { useEffect, useRef, useState } from 'react'
import type { Lang, ThemeMode } from '../lib/types'

export function SettingsMenu({
  lang,
  themeMode,
  copied,
  labels,
  onLang,
  onTheme,
  onCopy,
  onExportIcs,
}: {
  lang: Lang
  themeMode: ThemeMode
  copied: boolean
  labels: {
    settings: string
    language: string
    theme: string
    themeAuto: string
    themeLight: string
    themeDark: string
    copyLink: string
    copied: string
    exportIcs: string
  }
  onLang: (lang: Lang) => void
  onTheme: () => void
  onCopy: () => void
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
