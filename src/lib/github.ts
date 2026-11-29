export function githubAvatarUrl(login: string, size = 128) {
  // Stable redirect endpoint; size is a hint for CDN variants.
  return `https://github.com/${encodeURIComponent(login)}.png?size=${size}`
}

export function githubProfileUrl(login: string) {
  return `https://github.com/${encodeURIComponent(login)}`
}
