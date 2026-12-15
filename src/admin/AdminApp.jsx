import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { api } from './api'
import { SECTIONS, ALL_SECTIONS } from './sections'
import FieldEditor from './FieldEditor'
import { MediaLibrary } from './MediaField'
import servicesData from '../services_content_all.json'

const SERVICE_IDS = Object.keys(servicesData)

const getAt = (obj, path) => path.reduce((o, k) => (o == null ? o : o[k]), obj)
function setAt(obj, path, value) {
  if (!path.length) return value
  const [k, ...rest] = path
  const copy = Array.isArray(obj) ? obj.slice() : { ...obj }
  copy[k] = setAt(obj[k], rest, value)
  return copy
}

function Login({ onLoggedIn, notice, configured }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const s = await api.login(username, password)
      setPassword('')
      onLoggedIn(s.user)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={submit}>
        <img src="/assets/logo.png" alt="" className="login-logo" />
        <h1>Website admin</h1>
        <p className="muted">Staff sign-in to edit the Josan Construction &amp; Landscaping website.</p>
        {notice && <p className="notice">{notice}</p>}
        {!configured && <p className="error-text">Staff login is not set up yet. Add ADMIN_USERNAME and ADMIN_PASSWORD in the Vercel project settings.</p>}
        <label className="fld">
          <span className="fld-label">Username</span>
          <input type="text" autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} required autoFocus />
        </label>
        <label className="fld">
          <span className="fld-label">Password</span>
          <input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required />
        </label>
        {error && <p className="error-text" role="alert">{error}</p>}
        <button type="submit" className="btn primary wide" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <a className="back-link" href="/">← Back to the website</a>
      </form>
    </div>
  )
}

const PUBLISH_TEXT = {
  pending: 'Publishing… the website usually updates within 1–2 minutes.',
  success: 'Live on the website.',
  failure: 'Publishing failed. The change is saved, but the website did not rebuild. Check the deployment in Vercel.',
  local: 'Saved to the files on this computer (local test mode).',
  unknown: 'Saved. The website will update in a few minutes.'
}

function PublishBar({ items, onDismiss }) {
  if (!items.length) return null
  return (
    <div className="publish-list" aria-live="polite">
      {items.map(p => (
        <div key={p.id} className={`publish-item ${p.state}`}>
          <span className="dot" aria-hidden="true" />
          <span><strong>{p.label}</strong>: {PUBLISH_TEXT[p.state]}</span>
          {p.state !== 'pending' && <button type="button" className="btn-icon" aria-label="Dismiss" onClick={() => onDismiss(p.id)}>✕</button>}
        </div>
      ))}
    </div>
  )
}

function Welcome({ storeMode }) {
  return (
    <div className="welcome">
      <h2>Welcome</h2>
      <p>The easiest way to make changes is <a href="/?edit=1"><strong>editing on the website</strong></a>: click any text or photo on the page and change it right there.</p>
      <p>This page has the extra settings that aren’t shown on the page, like Google titles, chatbot answers and reviews. Choose one from the menu.</p>
      <ol>
        <li>Open a section and edit the text, photos or videos.</li>
        <li>Click <strong>Save &amp; publish</strong>.</li>
        <li>The live website updates by itself in about 1–2 minutes. Refresh the page to see it.</li>
      </ol>
      <p className="muted">Every save is recorded in the website’s history, so any change can be undone later by the developer.</p>
      {storeMode === 'local' && <p className="notice">Local test mode: saves are written to the files on this computer, not to the live website.</p>}
    </div>
  )
}

export default function AdminApp() {
  const [session, setSession] = useState(null)
  const [loginNotice, setLoginNotice] = useState('')
  const [files, setFiles] = useState({})
  const [sectionId, setSectionId] = useState(() => decodeURIComponent(location.hash.slice(1)) || '')
  const [publishes, setPublishes] = useState([])
  const [library, setLibrary] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const uploadsVersion = useRef(0)

  const section = ALL_SECTIONS.find(s => s.id === sectionId) || null
  const fileState = section ? files[section.file] : null

  const handleAuthError = useCallback(err => {
    if (err.status === 401) {
      setSession(s => ({ ...s, loggedIn: false }))
      setLoginNotice('Your session ended. Sign in again — your unsaved changes are kept.')
      return true
    }
    return false
  }, [])

  useEffect(() => {
    api.session().then(s => {
      // Logged in and no menu item asked for: go straight to editing on the website
      if (s.loggedIn && !location.hash.slice(1)) { location.replace('/?edit=1'); return }
      setSession(s)
    }).catch(() => setSession({ loggedIn: false, configured: true }))
  }, [])

  useEffect(() => {
    const onHash = () => setSectionId(decodeURIComponent(location.hash.slice(1)))
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const loadFile = useCallback(async (file, force = false) => {
    setFiles(f => ({ ...f, [file]: { ...(force ? {} : f[file]), loading: true, error: '' } }))
    try {
      const { data, version } = await api.load(file)
      setFiles(f => ({ ...f, [file]: { data, version, original: JSON.stringify(data), loading: false, error: '' } }))
    } catch (err) {
      if (!handleAuthError(err)) setFiles(f => ({ ...f, [file]: { ...f[file], loading: false, error: err.message } }))
    }
  }, [handleAuthError])

  useEffect(() => {
    if (!session?.loggedIn || !section) return
    const st = files[section.file]
    if (!st || (!st.data && !st.loading && !st.error)) loadFile(section.file)
  }, [session?.loggedIn, section, files, loadFile])

  const dirtyFiles = useMemo(() => new Set(
    Object.entries(files).filter(([, st]) => st.data && JSON.stringify(st.data) !== st.original).map(([f]) => f)
  ), [files])

  useEffect(() => {
    if (!dirtyFiles.size) return
    const warn = e => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirtyFiles])

  // Poll publishing progress for saved changes
  useEffect(() => {
    const pending = publishes.filter(p => p.state === 'pending')
    if (!pending.length) return
    const t = setTimeout(async () => {
      const updates = await Promise.all(pending.map(async p => {
        if (Date.now() - p.at > 8 * 60 * 1000) return [p.id, 'unknown']
        try { return [p.id, (await api.publishState(p.commit)).state] } catch { return [p.id, 'pending'] }
      }))
      setPublishes(list => list.map(p => {
        const u = updates.find(([id]) => id === p.id)
        return u && u[1] !== 'pending' ? { ...p, state: u[1] === 'unknown' ? 'unknown' : u[1] } : p
      }))
    }, 8000)
    return () => clearTimeout(t)
  }, [publishes])

  function openSection(id) {
    location.hash = id
    setSectionId(id)
    setSaveError('')
    setMenuOpen(false)
    window.scrollTo(0, 0)
  }

  function updateSection(value) {
    setFiles(f => ({ ...f, [section.file]: { ...f[section.file], data: setAt(f[section.file].data, section.path, value) } }))
  }

  async function save() {
    const st = files[section.file]
    setSaving(true)
    setSaveError('')
    try {
      const result = await api.save(section.file, st.data, st.version, section.label)
      setFiles(f => ({ ...f, [section.file]: { ...f[section.file], version: result.version, original: JSON.stringify(st.data) } }))
      setPublishes(list => [
        { id: `${Date.now()}`, label: section.label, commit: result.commit, state: result.commit ? 'pending' : (session.storeMode === 'local' ? 'local' : 'unknown'), at: Date.now() },
        ...list.filter(p => p.state === 'pending').slice(0, 4)
      ])
    } catch (err) {
      if (!handleAuthError(err)) setSaveError(err.message)
    } finally {
      setSaving(false)
    }
  }

  function discard() {
    setFiles(f => ({ ...f, [section.file]: { ...f[section.file], data: JSON.parse(f[section.file].original) } }))
    setSaveError('')
  }

  async function logout() {
    if (dirtyFiles.size && !window.confirm('You have unsaved changes. Log out anyway?')) return
    await api.logout().catch(() => {})
    setFiles({})
    setSession(s => ({ ...s, loggedIn: false }))
    setLoginNotice('You are logged out.')
  }

  const ctx = useMemo(() => ({
    mediaMode: session?.mediaMode,
    serviceIds: SERVICE_IDS,
    mediaLists: Boolean(section?.mediaLists),
    pickMedia: (onPick, kind) => setLibrary({ onPick, kind }),
    onUploaded: () => { uploadsVersion.current++ }
  }), [session?.mediaMode, section?.mediaLists])

  if (!session) return <div className="loading-page">Loading…</div>
  if (!session.loggedIn) {
    return <Login notice={loginNotice} configured={session.configured !== false}
      onLoggedIn={user => {
        setLoginNotice('')
        if (!location.hash.slice(1)) { location.replace('/?edit=1'); return }
        api.session().then(setSession).catch(() => setSession({ ...session, loggedIn: true, user }))
      }} />
  }

  const value = fileState?.data ? getAt(fileState.data, section.path) : undefined
  const isDirty = section && dirtyFiles.has(section.file)
  // Saving writes the whole file, so warn if edits made under another menu item would be published too
  const otherSectionsDirty = isDirty && (() => {
    const original = JSON.parse(fileState.original)
    return ALL_SECTIONS.some(s => s.file === section.file && s.id !== section.id &&
      JSON.stringify(getAt(fileState.data, s.path)) !== JSON.stringify(getAt(original, s.path)))
  })()

  return (
    <div className="admin">
      <datalist id="admin-service-ids">{SERVICE_IDS.map(id => <option key={id} value={id} />)}</datalist>

      <header className="topbar">
        <button type="button" className="menu-btn" aria-label="Open menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(o => !o)}>☰</button>
        <a href="#" className="brand" onClick={e => { e.preventDefault(); openSection('') }}>
          <img src="/assets/logo.png" alt="" /> <span>Website admin</span>
        </a>
        <div className="topbar-right">
          <a className="btn primary small" href="/?edit=1">✏️ Edit on the website</a>
          <span className="user">{session.user}</span>
          <button type="button" className="btn ghost small" onClick={logout}>Log out</button>
        </div>
      </header>

      {session.storeMode === 'unconfigured' && (
        <div className="banner error">Saving is not set up yet: add a GITHUB_TOKEN in the Vercel project settings. You can look around, but changes cannot be saved.</div>
      )}
      {session.mediaMode === 'unconfigured' && (
        <div className="banner warn">Uploading is not set up yet: connect a Vercel Blob store to the project. You can still choose photos already on the website.</div>
      )}

      <div className="layout">
        <nav className={`sidebar${menuOpen ? ' open' : ''}`} aria-label="Website sections">
          {SECTIONS.map(g => (
            <div key={g.group} className="nav-group">
              <h3>{g.group}</h3>
              {g.items.map(s => (
                <a key={s.id} href={`#${s.id}`} className={`nav-item${s.id === sectionId ? ' active' : ''}`}
                  onClick={e => { e.preventDefault(); openSection(s.id) }}>
                  {s.label}
                  {dirtyFiles.has(s.file) && <span className="dirty-dot" title="Unsaved changes" />}
                </a>
              ))}
            </div>
          ))}
        </nav>
        {menuOpen && <div className="sidebar-backdrop" onClick={() => setMenuOpen(false)} />}

        <main className="content">
          <PublishBar items={publishes} onDismiss={id => setPublishes(l => l.filter(p => p.id !== id))} />

          {!section && <Welcome storeMode={session.storeMode} />}

          {section && (
            <>
              <div className="section-head">
                <p className="crumb">{section.group}</p>
                <h1>{section.label}</h1>
                {section.help && <p className="help">{section.help}</p>}
              </div>

              {fileState?.loading && !fileState?.data && <p className="muted">Loading…</p>}
              {fileState?.error && (
                <div className="banner error">
                  {fileState.error}{' '}
                  <button type="button" className="btn small" onClick={() => loadFile(section.file, true)}>Try again</button>
                </div>
              )}

              {value !== undefined && (
                <>
                  <div className="editor">
                    <FieldEditor key={section.id} value={value} onChange={updateSection} ctx={ctx} map={section.map} />
                  </div>

                  <div className={`savebar${isDirty ? ' dirty' : ''}`}>
                    <div className="savebar-text">
                      {saveError
                        ? <span className="error-text">{saveError}{/changed somewhere else/.test(saveError) && <> <button type="button" className="btn small" onClick={() => loadFile(section.file, true)}>Reload</button></>}</span>
                        : isDirty
                          ? <span>Unsaved changes{otherSectionsDirty ? ' (this also saves your other unsaved edits on related pages)' : ''}</span>
                          : <span className="muted">All changes saved</span>}
                    </div>
                    <button type="button" className="btn ghost" disabled={!isDirty || saving} onClick={discard}>Discard changes</button>
                    <button type="button" className="btn primary" disabled={!isDirty || saving || session.storeMode === 'unconfigured'} onClick={save}>
                      {saving ? 'Saving…' : 'Save & publish'}
                    </button>
                  </div>
                </>
              )}
            </>
          )}
        </main>
      </div>

      {library && (
        <MediaLibrary kind={library.kind} ctx={ctx} onClose={() => setLibrary(null)}
          onPick={url => { library.onPick(url); setLibrary(null) }} />
      )}
    </div>
  )
}
