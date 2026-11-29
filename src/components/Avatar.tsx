import { useState } from 'react'
import { githubAvatarUrl, githubProfileUrl } from '../lib/github'

export function Avatar({
  login,
  name,
  size = 40,
}: {
  login: string
  name: string
  size?: number
}) {
  const [failed, setFailed] = useState(false)
  const src = githubAvatarUrl(login, size * 2)

  return (
    <a
      className="avatar"
      href={githubProfileUrl(login)}
      target="_blank"
      rel="noreferrer"
      title={`@${login}`}
      style={{ width: size, height: size }}
    >
      {!failed ? (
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
