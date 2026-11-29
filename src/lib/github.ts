export function githubAvatarUrl(login: string, size = 128) {
  // CDN avatar endpoint (more reliable on GitHub Pages than github.com/*.png redirects).
  return `https://avatars.githubusercontent.com/${encodeURIComponent(login)}?size=${size}`
}

export function githubProfileUrl(login: string) {
  return `https://github.com/${encodeURIComponent(login)}`
}
