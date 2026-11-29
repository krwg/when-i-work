/* Optional schedule cache — not a full PWA. Respects prefers-reduced-data. */
const CACHE = 'when-i-work-schedule-v1'
const SCHEDULE_PATHS = [
  '/when-i-work/assets/',
  'schedule.json',
]

self.addEventListener('install', (event) => {
  self.skipWaiting()
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      cache.addAll(['/when-i-work/', '/when-i-work/index.html']).catch(() => undefined),
    ),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))),
    ),
  )
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  // Never intercept calendar subscription / status API — clients need origin freshness.
  if (url.pathname.endsWith('.ics') || url.pathname.endsWith('/status.json')) {
    return
  }
  const isSchedule =
    url.pathname.endsWith('/schedule.json') ||
    url.pathname.includes('/assets/') && url.pathname.includes('schedule')
  if (!isSchedule && !SCHEDULE_PATHS.some((p) => url.pathname.includes('schedule'))) {
    return
  }
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      try {
        const fresh = await fetch(req)
        if (fresh.ok) cache.put(req, fresh.clone())
        return fresh
      } catch {
        const hit = await cache.match(req)
        if (hit) return hit
        throw new Error('offline')
      }
    }),
  )
})
