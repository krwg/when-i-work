import { useEffect, useState } from 'react'
import { githubProfileUrl } from '../lib/github'

type Props = {
  login: string
  name: string
  size?: number
}

export function Avatar({ login, name, size = 40 }: Props) {
  const [src, setSrc] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    const cacheKey = `kogda.avatar.${login}`
    const cached = sessionStorage.getItem(cacheKey)
    if (cached) {
      setSrc(cached)
      return
    }

    fetch(`https://api.github.com/users/${encodeURIComponent(login)}`, {
      headers: { Accept: 'application/vnd.github+json' },
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data: { avatar_url?: string }) => {
        if (cancelled || !data.avatar_url) return
        const url = `${data.avatar_url}${data.avatar_url.includes('?') ? '&' : '?'}s=${size * 2}`
        sessionStorage.setItem(cacheKey, url)
        setSrc(url)
      })
      .catch(() => {
        if (!cancelled) {
          // Fallback redirect used by GitHub profiles
          setSrc(`https://github.com/${encodeURIComponent(login)}.png?size=${size * 2}`)
        }
      })

    return () => {
      cancelled = true
    }
  }, [login, size])

  return (
    <a
      className="avatar"
      href={githubProfileUrl(login)}
      target="_blank"
      rel="noreferrer"
      title={`@${login}`}
      style={{ width: size, height: size }}
    >
      {src && !failed ? (
        <img
          src={src}
          alt={name}
          width={size}
          height={size}
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="avatar-fallback" aria-hidden>
          {name.slice(0, 1)}
        </span>
      )}
    </a>
  )
}
