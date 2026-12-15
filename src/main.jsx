import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// The site used to use hash URLs (josancll.ca/#/services/sod). Send anyone
// arriving on an old link to the matching clean URL (josancll.ca/services/sod).
if (window.location.hash.startsWith('#/')) {
  const cleanPath = window.location.hash.slice(1)
  window.history.replaceState(null, '', cleanPath)
}

// The HTML is prerendered at build time for search engines; React takes over here.
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

// Staff edit mode: after logging in at /admin, staff are sent here with ?edit=1.
// It lasts for this browser tab only (sessionStorage), so a new tab shows the normal site.
// The editor code is only downloaded in edit mode, so visitors never load it.
try {
  localStorage.removeItem('josan-edit') // older versions remembered edit mode permanently
  const params = new URLSearchParams(window.location.search)
  if (params.has('edit')) {
    sessionStorage.setItem('josan-edit', '1')
    params.delete('edit')
    const query = params.toString()
    window.history.replaceState(null, '', window.location.pathname + (query ? `?${query}` : '') + window.location.hash)
  }
  if (sessionStorage.getItem('josan-edit') === '1') {
    import('./editor/boot.jsx').then(m => m.default()).catch(() => {})
  }
} catch { /* storage blocked: no edit mode */ }
