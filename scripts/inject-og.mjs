import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const snippetPath = join(root, 'public/og-snippet.html')
const indexPath = join(root, 'dist/index.html')

if (!existsSync(snippetPath) || !existsSync(indexPath)) {
  console.warn('inject-og: skip (missing snippet or dist/index.html)')
  process.exit(0)
}

const snippet = readFileSync(snippetPath, 'utf8').trim()
let html = readFileSync(indexPath, 'utf8')

html = html
  .replace(/<meta property="og:title"[^>]*>/, '')
  .replace(/<meta property="og:description"[^>]*>/, '')
  .replace(/<meta name="description"[^>]*>/, '')

if (!html.includes('og:title')) {
  html = html.replace('</title>', `</title>\n    ${snippet}`)
}

writeFileSync(indexPath, html)
console.log('inject-og: patched dist/index.html')
