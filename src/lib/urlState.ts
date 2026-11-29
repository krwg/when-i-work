import type { Lang } from './types'

export function readUrlState() {
  const params = new URLSearchParams(window.location.search)
  const lang = params.get('lang')
  const date = params.get('date')
  return {
    lang: lang === 'ru' || lang === 'en' ? (lang as Lang) : null,
    date: date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : null,
  }
}

export function writeUrlState(opts: { lang: Lang; date: string; replace?: boolean }) {
  const replace = opts.replace !== false
  const url = new URL(window.location.href)
  url.searchParams.set('lang', opts.lang)
  url.searchParams.set('date', opts.date)
  const next = `${url.pathname}?${url.searchParams.toString()}${url.hash}`
  if (replace) window.history.replaceState(null, '', next)
  else window.history.pushState(null, '', next)
  return url.toString()
}
