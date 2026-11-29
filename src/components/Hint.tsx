import { useEffect, useId, useRef, useState } from 'react'

/** “?” control: hover (desktop) + click/tap to pin the tip. */
export function Hint({ text, label }: { text: string; label: string }) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLSpanElement>(null)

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

  return (
    <span className={`hint${open ? ' is-open' : ''}`} ref={rootRef}>
      <button
        type="button"
        className="hint-btn"
        aria-label={label}
        aria-expanded={open}
        aria-controls={id}
        title={text}
        onClick={() => setOpen((v) => !v)}
      >
        ?
      </button>
      <span className="hint-bubble" id={id} role="tooltip">
        {text}
      </span>
    </span>
  )
}
