import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const snippetPath = join(root, 'public/og-snippet.html')
const statusPath = join(root, 'public/status.json')
const indexPath = join(root, 'dist/index.html')

if (!existsSync(indexPath)) {
  console.warn('inject-og: skip (missing dist/index.html)')
  process.exit(0)
}

let html = readFileSync(indexPath, 'utf8')

const fallback = {
  ogTitle: 'When I work',
  ogDescription: 'Personal work calendar with a live shift status. GMT+3 (Europe/Moscow).',
}

let payload = fallback
if (existsSync(statusPath)) {
  try {
    payload = { ...fallback, ...JSON.parse(readFileSync(statusPath, 'utf8')) }
  } catch {
    /* keep fallback */
  }
}

const title = escapeAttr(payload.ogTitle || fallback.ogTitle)
const description = escapeAttr(payload.ogDescription || fallback.ogDescription)
const image = 'https://krwg.github.io/when-i-work/og-card.jpg'

html = html
  .replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${title}" />`)
  .replace(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${description}" />`)
  .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${description}" />`)
  .replace(/<meta name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${title}" />`)
  .replace(/<meta name="twitter:description"[^>]*>/, `<meta name="twitter:description" content="${description}" />`)

if (!html.includes('og:image:width')) {
  const imageBlock = [
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:secure_url" content="${image}" />`,
    `<meta property="og:image:type" content="image/jpeg" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
  ].join('\n    ')
  html = html.replace(/<meta property="og:image"[^>]*>/, imageBlock)
}

if (existsSync(snippetPath)) {
  // keep public/og-snippet.html in sync for debugging
  writeFileSync(
    snippetPath,
    `<!-- generated inject -->\n<meta property="og:title" content="${title}" />\n<meta property="og:description" content="${description}" />\n<meta name="description" content="${description}" />\n`,
  )
}

writeFileSync(indexPath, html)
console.log('inject-og: patched dist/index.html →', title)

function escapeAttr(value) {
  return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
}
