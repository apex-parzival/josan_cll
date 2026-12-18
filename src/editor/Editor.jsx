// On-page editor: hover to see what can be changed, click text or a photo to edit it,
// then "Save & publish". Shown only to a logged-in staff member.
import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '../admin/api'
import { uploadMedia, ACCEPT } from '../admin/upload'
import { MediaLibrary, MediaPreview } from '../admin/MediaField'
import {
  FILES, applyOp, applyToPage, contentChanged, describe, getAt, isVideo, loadDraft, loadPublished,
  mergeOp, storeDraft, storePublished
} from './content'
import { targetAt, targetRect, patchText, patchMedia, photoLists } from './hittest'

const TIP_KEY = 'josan-edit-tip-seen'

const PUBLISH_TEXT = {
  pending: 'Publishing… the live website updates in about 1–2 minutes.',
  success: 'Your changes are live on the website.',
  failure: 'Publishing failed. Your changes are saved, but the website did not rebuild. Ask the developer to check Vercel.',
  local: 'Saved to this computer (local test mode).',
  unknown: 'Saved. The website will update in a few minutes.'
}

function galleryLabel(id) {
  const cat = FILES.site.data.galleryPage?.categories?.find(c => c.id === id)
  return cat?.label || FILES.seo.data[id]?.name || id
}

// If a value is one photo in a list of photos (a gallery), return that list's path
function photoListOf(entry) {
  const parentPath = entry.path.slice(0, -1)
  const parent = getAt(FILES[entry.alias].data, parentPath)
  return Array.isArray(parent) && parent.every(v => typeof v === 'string') ? parentPath : null
}

function useViewport() {
  const [vp, setVp] = useState({ w: window.innerWidth, h: window.innerHeight })
  useEffect(() => {
    const on = () => setVp({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return vp
}

function popStyle(rect, vp) {
  if (vp.w < 640 || !rect) return { left: 0, right: 0, bottom: 0, width: 'auto', borderRadius: '14px 14px 0 0' }
  const width = Math.min(400, vp.w - 24)
  const left = Math.min(Math.max(12, rect.left), vp.w - width - 12)
  if (vp.h - rect.bottom > 300 || rect.top < 300) return { left, width, top: Math.min(rect.bottom + 10, vp.h - 200) }
  return { left, width, bottom: vp.h - rect.top + 10 }
}

function TextPopover({ target, vp, onApply, onClose }) {
  const entry = target.entry
  const [value, setValue] = useState(String(entry.value))
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.focus()
    try { el.setSelectionRange(el.value.length, el.value.length) } catch { /* not supported by this input */ }
  }, [])
  const isNumber = entry.kind === 'number'
  const long = value.length > 70 || value.includes('\n')
  const apply = () => {
    if (isNumber) {
      const n = Number(value)
      if (!value.trim() || !Number.isFinite(n)) return
      onApply(n)
    } else onApply(value)
  }
  const where = describe(entry.alias, entry.path)
  return (
    <div className="je-pop" style={popStyle(targetRect(target), vp)} role="dialog" aria-label="Edit text"
      onKeyDown={e => {
        if (e.key === 'Escape') onClose()
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey || (!long && !e.shiftKey))) { e.preventDefault(); apply() }
      }}>
      <div className="je-pop-head">
        <strong>Edit text</strong>
        <button type="button" className="btn-icon" aria-label="Close" onClick={onClose}>✕</button>
      </div>
      {where && <p className="je-where">{where}</p>}
      {isNumber
        ? <input ref={ref} type="text" inputMode="numeric" value={value} onChange={e => setValue(e.target.value.replace(/[^\d.]/g, ''))} />
        : <textarea ref={ref} value={value} rows={Math.min(12, Math.max(2, Math.ceil(value.length / 42) + (value.match(/\n/g) || []).length))}
            onChange={e => setValue(e.target.value)} />}
      {!isNumber && long && <p className="je-hint">Press Enter for a new line. Ctrl + Enter to finish.</p>}
      <div className="je-pop-actions">
        <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
        <button type="button" className="btn primary" onClick={apply}>Done</button>
      </div>
    </div>
  )
}

function MediaPopover({ target, vp, ctx, onReplace, onRemove, onAdd, onClose }) {
  const fileRef = useRef(null)
  const [current, setCurrent] = useState(null) // which item a file upload is for
  return (
    <div className="je-pop" style={popStyle(targetRect(target), vp)} role="dialog" aria-label="Change photo"
      onKeyDown={e => e.key === 'Escape' && onClose()}>
      <div className="je-pop-head">
        <strong>{target.items.some(i => isVideo(i.entry.value)) ? 'Change video or photo' : 'Change photo'}</strong>
        <button type="button" className="btn-icon" aria-label="Close" onClick={onClose}>✕</button>
      </div>
      {target.items.map((item, i) => {
        const video = isVideo(item.entry.value) || item.attr === 'video'
        const list = photoListOf(item.entry)
        return (
          <div key={i} className="je-media-item">
            <MediaPreview src={item.entry.value} small />
            <div className="je-media-side">
              {item.attr === 'poster' && <p className="je-where">Cover image shown before the video plays</p>}
              {describe(item.entry.alias, item.entry.path) && <p className="je-where">{describe(item.entry.alias, item.entry.path)}</p>}
              <button type="button" className="btn primary" disabled={ctx.busy}
                onClick={() => { setCurrent(item); fileRef.current.click() }}>
                Upload new {video ? 'video' : 'photo'}
              </button>
              <button type="button" className="btn ghost" disabled={ctx.busy}
                onClick={() => ctx.pickMedia(url => onReplace(item, url), video ? 'video' : 'image')}>
                Choose from library
              </button>
              {list && (
                <>
                  <button type="button" className="btn ghost danger-text" disabled={ctx.busy} onClick={() => onRemove(item, list)}>
                    Remove from gallery
                  </button>
                  <button type="button" className="btn ghost" disabled={ctx.busy} onClick={() => onAdd(item.entry.alias, list)}>
                    + Add more photos here
                  </button>
                </>
              )}
            </div>
          </div>
        )
      })}
      <input ref={fileRef} type="file" hidden accept={ACCEPT} onChange={async e => {
        const file = e.target.files?.[0]
        e.target.value = ''
        if (file && current) {
          const url = await ctx.upload([file])
          if (url[0]) onReplace(current, url[0])
        }
      }} />
    </div>
  )
}

function AddPhotosPopover({ list, vp, ctx, onAdd, onClose }) {
  const keys = Object.keys(FILES.galleries.data)
  const [key, setKey] = useState(list.key && list.key !== '*' ? list.key : '')
  const fileRef = useRef(null)
  const rect = list.el.isConnected ? list.el.getBoundingClientRect() : null
  return (
    <div className="je-pop" style={popStyle(rect && { left: rect.left, top: rect.top, bottom: rect.top + 10 }, vp)}
      role="dialog" aria-label="Add photos" onKeyDown={e => e.key === 'Escape' && onClose()}>
      <div className="je-pop-head">
        <strong>Add photos</strong>
        <button type="button" className="btn-icon" aria-label="Close" onClick={onClose}>✕</button>
      </div>
      <label className="fld">
        <span className="fld-label">Which gallery?</span>
        <select value={key} onChange={e => setKey(e.target.value)}>
          <option value="" disabled>Choose a service…</option>
          {keys.map(k => <option key={k} value={k}>{galleryLabel(k)}</option>)}
        </select>
      </label>
      <div className="je-pop-actions">
        <button type="button" className="btn ghost" disabled={!key || ctx.busy}
          onClick={() => ctx.pickMedia(url => onAdd(key, [url]), 'image')}>Choose from library</button>
        <button type="button" className="btn primary" disabled={!key || ctx.busy} onClick={() => fileRef.current.click()}>
          Upload photos
        </button>
      </div>
      <p className="je-hint">You can select several photos at once. Big photos are made smaller automatically.</p>
      <input ref={fileRef} type="file" hidden multiple accept="image/jpeg,image/png,image/webp,image/gif,image/avif" onChange={async e => {
        const files = Array.from(e.target.files || [])
        e.target.value = ''
        if (!files.length) return
        const urls = await ctx.upload(files)
        if (urls.length) onAdd(key, urls)
      }} />
    </div>
  )
}

export default function Editor({ session }) {
  const vp = useViewport()
  const [enabled, setEnabled] = useState(true)
  const [ops, setOps] = useState(() => loadDraft())
  const [hover, setHover] = useState(null)
  const [active, setActive] = useState(null) // { kind: 'text'|'media'|'add', target }
  const [library, setLibrary] = useState(null)
  const [lists, setLists] = useState([])
  const [busy, setBusy] = useState(null) // upload progress text
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null) // { type, text }
  const [publishes, setPublishes] = useState([])
  const [menuOpen, setMenuOpen] = useState(false)
  const [tip, setTip] = useState(() => !localStorage.getItem(TIP_KEY))
  const mouse = useRef(null)
  const leaving = useRef(false)
  const opsRef = useRef(ops)
  opsRef.current = ops

  // Re-apply recently published changes (until the rebuilt site is live) and unsaved edits
  useEffect(() => {
    const published = loadPublished()
    storePublished(published)
    applyToPage([...published.flatMap(p => p.ops), ...loadDraft()])
  }, [])

  useEffect(() => { storeDraft(ops) }, [ops])

  useEffect(() => {
    if (!ops.length) return
    const warn = e => { if (leaving.current) return; e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [ops.length])

  // Hover highlight
  const refreshHover = useCallback(() => {
    if (!enabled || active || library || !mouse.current) { setHover(null); return }
    const t = targetAt(mouse.current.x, mouse.current.y)
    setHover(t ? { rect: targetRect(t), kind: t.type === 'media' ? 'media' : 'text' } : null)
  }, [enabled, active, library])

  useEffect(() => {
    let frame = 0
    const schedule = () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; refreshHover() }) }
    const onMove = e => { mouse.current = { x: e.clientX, y: e.clientY }; schedule() }
    const onLeave = () => { mouse.current = null; schedule() }
    window.addEventListener('mousemove', onMove, { passive: true })
    window.addEventListener('scroll', schedule, { passive: true })
    document.documentElement.addEventListener('mouseleave', onLeave)
    schedule()
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('scroll', schedule)
      document.documentElement.removeEventListener('mouseleave', onLeave)
    }
  }, [refreshHover])

  // Click to edit (capture phase, before the website's own click handlers)
  useEffect(() => {
    if (!enabled) return
    const onClick = e => {
      if (e.composedPath().some(n => n.id === 'josan-editor')) return
      if (library) return
      if (active) {
        // Clicking the page while a box is open just closes the box
        e.preventDefault()
        e.stopPropagation()
        e.stopImmediatePropagation()
        setActive(null)
        return
      }
      const t = targetAt(e.clientX, e.clientY)
      if (!t) return
      e.preventDefault()
      e.stopPropagation()
      e.stopImmediatePropagation()
      setHover(null)
      setActive({ kind: t.type === 'media' ? 'media' : 'text', target: t })
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [enabled, active, library])

  // "+ Add photos" buttons over gallery grids
  useEffect(() => {
    if (!enabled) { setLists([]); return }
    let frame = 0
    const update = () => {
      frame = 0
      setLists(photoLists().map(l => ({ ...l, rect: l.el.getBoundingClientRect() }))
        .filter(l => l.rect.bottom > 60 && l.rect.top < window.innerHeight - 40 && l.rect.width > 0))
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    const timer = setInterval(schedule, 800)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    schedule()
    return () => {
      clearInterval(timer)
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [enabled])

  // Publishing progress
  useEffect(() => {
    const pending = publishes.filter(p => p.state === 'pending')
    if (!pending.length) return
    const t = setTimeout(async () => {
      const states = await Promise.all(pending.map(async p => {
        if (Date.now() - p.at > 8 * 60 * 1000) return 'unknown'
        try { return (await api.publishState(p.commit)).state } catch { return 'pending' }
      }))
      setPublishes(list => list.map(p => {
        const i = pending.findIndex(x => x.id === p.id)
        return i >= 0 && states[i] !== 'pending' ? { ...p, state: states[i] } : p
      }))
    }, 8000)
    return () => clearTimeout(t)
  }, [publishes])

  const addOp = o => setOps(list => mergeOp(list, o))

  async function upload(files) {
    const urls = []
    const failed = []
    for (let i = 0; i < files.length; i++) {
      const label = files.length > 1 ? `Uploading ${i + 1} of ${files.length}…` : 'Uploading…'
      setBusy(label)
      try {
        urls.push(await uploadMedia(files[i], session.mediaMode, p => setBusy(`${label} ${p}%`)))
      } catch (err) {
        failed.push(err.message)
      }
    }
    setBusy(null)
    if (failed.length) setMessage({ type: 'error', text: failed.join(' ') })
    return urls
  }

  function applyText(target, value) {
    const entry = target.entry
    const before = entry.value
    if (value !== before) {
      applyOp(FILES[entry.alias].data, { op: 'set', path: entry.path, value })
      patchText(target, before, value)
      addOp({ op: 'set', alias: entry.alias, path: entry.path, value, before })
      contentChanged()
    }
    setActive(null)
  }

  function replaceMedia(target, item, url) {
    const entry = item.entry
    applyOp(FILES[entry.alias].data, { op: 'set', path: entry.path, value: url })
    patchMedia(target.node, item.attr, url)
    addOp({ op: 'set', alias: entry.alias, path: entry.path, value: url, before: entry.value })
    contentChanged()
    setActive(null)
  }

  function removeFromList(item, listPath) {
    const o = { op: 'remove', alias: item.entry.alias, path: listPath, value: item.entry.value }
    applyOp(FILES[o.alias].data, o)
    addOp(o)
    contentChanged()
    setActive(null)
  }

  function addToList(alias, path, urls) {
    const o = { op: 'add', alias, path, items: urls }
    applyOp(FILES[alias].data, o)
    addOp(o)
    contentChanged()
    setActive(null)
    setMessage({ type: 'ok', text: `${urls.length} photo${urls.length > 1 ? 's' : ''} added. Press “Save & publish” when you're done.` })
  }

  async function save() {
    setSaving(true)
    setMessage(null)
    const pending = opsRef.current
    const aliases = [...new Set(pending.map(o => o.alias))]
    let remaining = pending
    try {
      for (const alias of aliases) {
        const fileOps = pending.filter(o => o.alias === alias)
        const { data, version } = await api.load(FILES[alias].file)
        fileOps.forEach(o => applyOp(data, o))
        const n = fileOps.length
        const result = await api.save(FILES[alias].file, data, version, `edited on the website (${n} change${n > 1 ? 's' : ''})`)
        remaining = remaining.filter(o => o.alias !== alias)
        setOps(remaining)
        storePublished([...loadPublished(), { at: Date.now(), ops: fileOps }])
        setPublishes(list => [...list.filter(p => p.state === 'pending'), {
          id: `${Date.now()}-${alias}`, commit: result.commit, at: Date.now(),
          state: result.commit ? 'pending' : (session.storeMode === 'local' ? 'local' : 'unknown')
        }])
      }
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.status === 401
          ? 'Your login has ended. Your changes are kept on this computer: log in again, then press Save & publish.'
          : `Could not save: ${err.message}`,
        login: err.status === 401
      })
    } finally {
      setSaving(false)
    }
  }

  function undoAll() {
    storeDraft([])
    setOps([])
    leaving.current = true
    location.reload()
  }

  // Finish: log out and go back to the normal website. Unpublished edits are kept for next time.
  async function exitEditing() {
    if (ops.length && !window.confirm('Some changes are not published yet. Log out anyway? They stay saved on this computer and come back next time you log in.')) return
    await api.logout().catch(() => {})
    sessionStorage.removeItem('josan-edit')
    leaving.current = true
    location.href = location.pathname
  }

  const ctx = {
    mediaMode: session.mediaMode,
    busy: Boolean(busy),
    upload,
    pickMedia: (onPick, kind) => setLibrary({ onPick, kind }),
    onUploaded: () => {}
  }

  const publishState = publishes.length ? publishes.reduce((s, p) => (p.state === 'pending' ? 'pending' : s), publishes[publishes.length - 1].state) : null
  const count = ops.length

  return (
    <>
      {hover && (
        <div className={`je-hover ${hover.kind}`} style={{ left: hover.rect.left - 4, top: hover.rect.top - 4, width: hover.rect.width + 8, height: hover.rect.height + 8 }}>
          <span>{hover.kind === 'media' ? '📷 Click to change' : '✏️ Click to edit'}</span>
        </div>
      )}

      {enabled && !active && lists.map((l, i) => (
        <button key={i} type="button" className="je-add-btn"
          style={{ left: l.rect.right - 12, top: Math.max(80, l.rect.top + 12), transform: 'translateX(-100%)' }}
          onClick={() => setActive({ kind: 'add', target: l })}>
          ＋ Add photos{l.key && l.key !== '*' ? ` to ${galleryLabel(l.key)}` : ''}
        </button>
      ))}

      {active?.kind === 'text' && (
        <TextPopover key={active.target.entry.path.join('.')} target={active.target} vp={vp}
          onApply={v => applyText(active.target, v)} onClose={() => setActive(null)} />
      )}
      {active?.kind === 'media' && (
        <MediaPopover target={active.target} vp={vp} ctx={ctx}
          onReplace={(item, url) => replaceMedia(active.target, item, url)}
          onRemove={removeFromList}
          onAdd={(alias, path) => setActive({ kind: 'add', target: { el: active.target.node, alias, key: path[0] } })}
          onClose={() => setActive(null)} />
      )}
      {active?.kind === 'add' && (
        <AddPhotosPopover list={active.target} vp={vp} ctx={ctx}
          onAdd={(key, urls) => addToList('galleries', [key], urls)} onClose={() => setActive(null)} />
      )}

      {library && (
        <MediaLibrary kind={library.kind} ctx={ctx} onClose={() => setLibrary(null)}
          onPick={url => { const f = library.onPick; setLibrary(null); f(url) }} />
      )}

      {tip && (
        <div className="je-tip" role="note">
          <strong>You're editing the website</strong>
          <ol>
            <li>Move the mouse over the page: anything with a green box can be changed.</li>
            <li>Click text to change it, or click a photo to replace it. In the Gallery, use “＋ Add photos”.</li>
            <li>Press <b>Save &amp; publish</b>. The live website updates in about 1–2 minutes.</li>
          </ol>
          <p>To click links and buttons normally, switch <b>Editing</b> off.</p>
          <button type="button" className="btn primary" onClick={() => { localStorage.setItem(TIP_KEY, '1'); setTip(false) }}>Got it</button>
        </div>
      )}

      <div className="je-bar" role="toolbar" aria-label="Website editor">
        <span className="je-staff" title="You are logged in as staff">👤 Staff</span>
        <label className="je-switch" title="Turn off to use links and buttons normally">
          <input type="checkbox" checked={enabled} onChange={e => { setEnabled(e.target.checked); setActive(null) }} />
          <span className="je-switch-track" aria-hidden="true" />
          <span>Editing {enabled ? 'on' : 'off'}</span>
        </label>

        <span className="je-status" aria-live="polite">
          {busy
            ? busy
            : saving
              ? 'Saving…'
              : message
                ? <span className={message.type === 'error' ? 'je-err' : ''}>
                    {message.text}{message.login && <> <a href="/admin">Log in</a></>}
                    <button type="button" className="je-x" aria-label="Dismiss" onClick={() => setMessage(null)}>✕</button>
                  </span>
                : count
                  ? <><b>{count}</b> change{count > 1 ? 's' : ''} not published yet</>
                  : publishState
                    ? <span className={`je-pub ${publishState}`}>{PUBLISH_TEXT[publishState]}</span>
                    : 'Click any text or photo to change it'}
        </span>

        {count > 0 && <button type="button" className="btn ghost small" disabled={saving} onClick={undoAll}>Undo all</button>}
        <button type="button" className="btn primary small" disabled={!count || saving || Boolean(busy) || session.storeMode === 'unconfigured'} onClick={save}>
          {saving ? 'Saving…' : 'Save & publish'}
        </button>

        <div className="je-menu">
          <button type="button" className="btn ghost small" aria-haspopup="menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(o => !o)}>⋯</button>
          {menuOpen && (
            <div className="je-menu-list" role="menu" onMouseLeave={() => setMenuOpen(false)}>
              <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); setTip(true) }}>How does this work?</button>
              <a role="menuitem" href="/admin#more">More settings (Google text, chatbot, reviews…)</a>
              <button type="button" role="menuitem" className="je-danger" onClick={() => { setMenuOpen(false); exitEditing() }}>🔒 Log out</button>
            </div>
          )}
        </div>

        <button type="button" className="btn small je-logout" onClick={exitEditing}
          title={count ? 'Logs you out. Changes you have not published are kept on this computer for next time.' : 'Log out and see the website the way visitors see it'}>
          🔒 Log out
        </button>
      </div>
    </>
  )
}
