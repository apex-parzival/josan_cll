// Photo / video fields: preview, upload, pick from the media library, and photo lists.
import { useEffect, useRef, useState } from 'react'
import { uploadMedia, ACCEPT } from './upload'
import { api } from './api'

export const MEDIA_VALUE = /\.(webp|png|jpe?g|gif|avif|svg|mp4|webm|mov)(\?.*)?$/i
const VIDEO = /\.(mp4|webm|mov)(\?.*)?$/i
export const isVideo = src => VIDEO.test(src || '')

export function MediaPreview({ src, small }) {
  const [broken, setBroken] = useState(false)
  useEffect(() => setBroken(false), [src])
  if (!src) return <div className={`preview empty${small ? ' small' : ''}`}>No file</div>
  if (broken) return <div className={`preview empty${small ? ' small' : ''}`}>Can’t load file</div>
  return (
    <div className={`preview${small ? ' small' : ''}`}>
      {isVideo(src)
        ? <video src={src} muted playsInline preload="metadata" onError={() => setBroken(true)} />
        : <img src={src} alt="" loading="lazy" onError={() => setBroken(true)} />}
      {isVideo(src) && <span className="badge-video">Video</span>}
    </div>
  )
}

function Progress({ value, text }) {
  return (
    <div className="progress" role="status">
      <div className="progress-bar"><span style={{ width: `${value}%` }} /></div>
      <span>{text || `Uploading… ${value}%`}</span>
    </div>
  )
}

export default function MediaField({ label, name, value, onChange, ctx }) {
  const [progress, setProgress] = useState(null)
  const [error, setError] = useState('')
  const fileRef = useRef(null)
  const kind = isVideo(value) || /video/i.test(name) ? 'video' : 'image'

  async function onFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setError('')
    setProgress(0)
    try {
      onChange(await uploadMedia(file, ctx.mediaMode, setProgress))
      ctx.onUploaded()
    } catch (err) {
      setError(err.message)
    } finally {
      setProgress(null)
    }
  }

  return (
    <div className="fld media-fld">
      {label && <span className="fld-label">{label}</span>}
      <div className="media-row">
        <MediaPreview src={value} />
        <div className="media-side">
          <div className="media-btns">
            <button type="button" className="btn" disabled={progress !== null} onClick={() => fileRef.current.click()}>
              Upload new {kind}
            </button>
            <button type="button" className="btn ghost" disabled={progress !== null} onClick={() => ctx.pickMedia(url => onChange(url), kind)}>
              Choose from library
            </button>
          </div>
          {progress !== null && <Progress value={progress} />}
          {error && <p className="error-text">{error}</p>}
          <input className="media-url" type="text" value={value} aria-label={`${label || 'Media'} address`} onChange={e => onChange(e.target.value)} />
        </div>
      </div>
      <input ref={fileRef} type="file" hidden accept={ACCEPT} onChange={onFile} />
    </div>
  )
}

// A list of photos (e.g. a gallery category): thumbnails with reorder/remove, multi-upload.
export function MediaGrid({ label, value, onChange, ctx }) {
  const [status, setStatus] = useState(null)
  const [errors, setErrors] = useState([])
  const fileRef = useRef(null)

  async function onFiles(e) {
    const files = Array.from(e.target.files || [])
    e.target.value = ''
    if (!files.length) return
    setErrors([])
    const added = []
    const failed = []
    for (let i = 0; i < files.length; i++) {
      setStatus({ value: 0, text: `Uploading ${i + 1} of ${files.length}…` })
      try {
        added.push(await uploadMedia(files[i], ctx.mediaMode, p => setStatus({ value: p, text: `Uploading ${i + 1} of ${files.length}… ${p}%` })))
      } catch (err) {
        failed.push(err.message)
      }
    }
    setStatus(null)
    setErrors(failed)
    if (added.length) { onChange([...value, ...added]); ctx.onUploaded() }
  }

  const moveTo = (i, dir) => {
    const j = i + dir
    if (j < 0 || j >= value.length) return
    const next = value.slice();
    [next[i], next[j]] = [next[j], next[i]]
    onChange(next)
  }

  return (
    <div className="fld">
      {label && <span className="fld-label">{label} <span className="count">{value.length}</span></span>}
      <div className="media-grid">
        {value.map((src, i) => (
          <div key={`${src}-${i}`} className="media-tile">
            <MediaPreview src={src} small />
            <div className="tile-actions">
              <button type="button" className="btn-icon" aria-label="Move earlier" disabled={i === 0} onClick={() => moveTo(i, -1)}>←</button>
              <button type="button" className="btn-icon" aria-label="Move later" disabled={i === value.length - 1} onClick={() => moveTo(i, 1)}>→</button>
              <button type="button" className="btn-icon danger" aria-label="Remove photo" onClick={() => onChange(value.filter((_, j) => j !== i))}>✕</button>
            </div>
          </div>
        ))}
        <div className="media-tile add-tile">
          <button type="button" className="btn" disabled={status !== null} onClick={() => fileRef.current.click()}>+ Upload photos</button>
          <button type="button" className="btn ghost" disabled={status !== null} onClick={() => ctx.pickMedia(url => onChange([...value, url]), 'image')}>Choose from library</button>
        </div>
      </div>
      {status && <Progress value={status.value} text={status.text} />}
      {errors.map((e, i) => <p key={i} className="error-text">{e}</p>)}
      <input ref={fileRef} type="file" hidden multiple accept={ACCEPT} onChange={onFiles} />
    </div>
  )
}

// Pop-up library of uploaded files and the photos/videos already on the website.
export function MediaLibrary({ kind, onPick, onClose, ctx }) {
  const [tab, setTab] = useState('uploads')
  const [query, setQuery] = useState('')
  const [uploads, setUploads] = useState(null)
  const [site, setSite] = useState(null)
  const [error, setError] = useState('')
  const [progress, setProgress] = useState(null)
  const fileRef = useRef(null)

  useEffect(() => {
    api.uploads().then(d => setUploads(d.files)).catch(e => { setUploads([]); setError(e.message) })
    api.siteAssets().then(setSite).catch(() => setSite([]))
  }, [])

  useEffect(() => {
    const onKey = e => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  async function onFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setError('')
    setProgress(0)
    try {
      const url = await uploadMedia(file, ctx.mediaMode, setProgress)
      ctx.onUploaded()
      onPick(url)
    } catch (err) {
      setError(err.message)
    } finally {
      setProgress(null)
    }
  }

  const list = (tab === 'uploads' ? uploads : site) || []
  const matchKind = f => kind === 'video' ? isVideo(f.url) : !isVideo(f.url)
  const shown = list.filter(f => matchKind(f) && (!query || f.name.toLowerCase().includes(query.toLowerCase())))
  const loading = (tab === 'uploads' ? uploads : site) === null

  return (
    <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="Media library">
        <div className="modal-head">
          <h2>Choose {kind === 'video' ? 'a video' : 'an image'}</h2>
          <button type="button" className="btn-icon" aria-label="Close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-tools">
          <div className="tabs" role="tablist">
            <button type="button" role="tab" aria-selected={tab === 'uploads'} className={tab === 'uploads' ? 'active' : ''} onClick={() => setTab('uploads')}>Uploaded</button>
            <button type="button" role="tab" aria-selected={tab === 'site'} className={tab === 'site' ? 'active' : ''} onClick={() => setTab('site')}>Already on the website</button>
          </div>
          <input className="search" type="search" placeholder="Search by file name…" value={query} onChange={e => setQuery(e.target.value)} />
          <button type="button" className="btn" disabled={progress !== null} onClick={() => fileRef.current.click()}>Upload new</button>
        </div>
        {progress !== null && <Progress value={progress} />}
        {error && <p className="error-text">{error}</p>}
        <div className="modal-body">
          {loading && <p className="muted">Loading…</p>}
          {!loading && shown.length === 0 && <p className="muted">{tab === 'uploads' ? `Nothing uploaded yet. Use “Upload new”.` : 'Nothing matches.'}</p>}
          <div className="library-grid">
            {shown.slice(0, 300).map(f => (
              <button type="button" key={f.url} className="library-item" onClick={() => onPick(f.url)} title={f.name}>
                <MediaPreview src={f.url} small />
                <span className="library-name">{f.name}</span>
              </button>
            ))}
          </div>
          {shown.length > 300 && <p className="muted">Showing 300 of {shown.length}. Search to narrow it down.</p>}
        </div>
        <input ref={fileRef} type="file" hidden accept={ACCEPT} onChange={onFile} />
      </div>
    </div>
  )
}
