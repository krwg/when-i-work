import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

function prefersReducedData() {
  try {
    return window.matchMedia('(prefers-reduced-data: reduce)').matches
  } catch {
    return false
  }
}

// PWA SW: shell + schedule/status cache. Skipped on prefers-reduced-data.
if (import.meta.env.PROD && 'serviceWorker' in navigator && !prefersReducedData()) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {
      /* optional */
    })
  })
}
