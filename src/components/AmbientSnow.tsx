/** Quiet background snowfall — only when winter season is on. */
export function AmbientSnow() {
  return (
    <div className="ambient-snow" aria-hidden>
      {Array.from({ length: 18 }, (_, i) => (
        <span key={i} className={`flake f${i + 1}`} />
      ))}
    </div>
  )
}
