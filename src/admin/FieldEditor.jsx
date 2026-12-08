// Turns any piece of JSON content into an editing form:
// text -> text boxes, photo/video paths -> media pickers, lists -> reorderable cards.
import { useEffect, useRef, useState } from 'react'
import MediaField, { MediaGrid, MediaPreview, MEDIA_VALUE } from './MediaField'

const LABELS = {
  image: 'Photo', img: 'Photo', alt: 'Photo description (for Google & screen readers)',
  imageAlt: 'Photo description (for Google & screen readers)', video: 'Video', videoUrl: 'Video',
  thumbnailUrl: 'Video thumbnail', logo: 'Logo', h1: 'Page heading (H1)', service: 'Service page',
  related: 'Related service pages', loc: 'Location', slug: 'Page address (slug)', published: 'Published date',
  updated: 'Last updated date', checked: 'Sources checked on', url: 'Link (URL)', tag: 'Type',
  intro: 'Introduction', after: 'Text after the list', bullets: 'Bullet points', mapAddress: 'Address for the map',
  initiallyShown: 'Cards shown before "Show All"', defaultImage: 'Default sharing image',
  yearsExperience: 'Years of experience', number: 'Number', suffix: 'After the number (e.g. + or %)'
}

const SELECTS = {
  tag: [['p', 'Paragraph'], ['h2', 'Heading'], ['h3', 'Sub-heading']],
  size: [['large', 'Large'], ['small', 'Small']]
}

const MEDIA_KEY = /(^|[a-z])(image|img|photo|video|videoUrl|thumbnailUrl|logo|poster)$/i
const LONG_KEY = /(text|description|subtitle|paragraphs?|intro|answer|after|message|desc|body|welcome|fallback|warning|disclaimer)$/i
const SUMMARY_KEYS = ['title', 'label', 'heading', 'name', 'question', 'q', 'slug', 'author', 'text', 'alt', 'service', 'id']
const KEEP_ON_NEW = ['stars', 'tag', 'size', 'suffix']

export function humanize(key) {
  if (LABELS[key]) return LABELS[key]
  let k = String(key)
  if (/^[A-Z0-9_]+$/.test(k)) k = k.toLowerCase()
  const s = k.replace(/[_-]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().trim()
  return s.charAt(0).toUpperCase() + s.slice(1)
}

const isMedia = (key, value) => typeof value === 'string' && (MEDIA_KEY.test(String(key)) || MEDIA_VALUE.test(value))
const isPrimitive = v => v === null || ['string', 'number', 'boolean'].includes(typeof v)

function blank(v, key) {
  if (KEEP_ON_NEW.includes(key) && isPrimitive(v)) return v
  if (Array.isArray(v)) return []
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blank(x, k)]))
  if (typeof v === 'number') return 0
  if (typeof v === 'boolean') return false
  return ''
}

// First photo/video in an item, shown as a thumbnail on its card
function thumbOf(item) {
  if (!item || typeof item !== 'object') return null
  for (const [k, v] of Object.entries(item)) if (isMedia(k, v) && v) return v
  return null
}

function summarize(item, index) {
  if (typeof item === 'string') return item || `Item ${index + 1}`
  if (item && typeof item === 'object') {
    for (const k of SUMMARY_KEYS) {
      if (typeof item[k] === 'string' && item[k].trim()) return item[k].length > 90 ? item[k].slice(0, 90) + '…' : item[k]
    }
  }
  return `Item ${index + 1}`
}

// An object whose keys are ids (e.g. one entry per service) rather than fixed field names.
function isMapLike(value) {
  const keys = Object.keys(value)
  if (keys.length < 3) return false
  const vals = Object.values(value)
  return vals.every(v => v !== null && typeof v === 'object') && keys.filter(k => k.includes('-')).length >= keys.length / 2
}

function AutoTextarea({ value, onChange, id }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight + 2, 480)}px`
  }, [value])
  return <textarea id={id} ref={ref} rows={2} value={value} onChange={e => onChange(e.target.value)} />
}

let uid = 0
const useId = () => { const r = useRef(null); if (r.current === null) r.current = `f${++uid}`; return r.current }

function TextField({ name, label, value, onChange, ctx }) {
  const id = useId()
  const long = LONG_KEY.test(String(name)) || value.length > 70 || value.includes('\n')
  let input
  if (SELECTS[name] && (value === '' || SELECTS[name].some(([v]) => v === value))) {
    input = (
      <select id={id} value={value} onChange={e => onChange(e.target.value)}>
        {value === '' && <option value="">Choose…</option>}
        {SELECTS[name].map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    )
  } else if (name === 'service' || ctx.serviceList) {
    input = <input id={id} type="text" list="admin-service-ids" value={value} onChange={e => onChange(e.target.value)} />
  } else if (long) {
    input = <AutoTextarea id={id} value={value} onChange={onChange} />
  } else {
    input = <input id={id} type="text" value={value} onChange={e => onChange(e.target.value)} />
  }
  return (
    <div className="fld">
      <label className="fld-label" htmlFor={id}>{label}</label>
      {input}
    </div>
  )
}

export function Field({ name, value, onChange, ctx, label }) {
  const lbl = label ?? humanize(name)
  const id = useId()
  if (value === null || value === undefined) value = ''
  if (typeof value === 'string') {
    if (isMedia(name, value)) return <MediaField label={lbl} name={name} value={value} onChange={onChange} ctx={ctx} />
    return <TextField name={name} label={lbl} value={value} onChange={onChange} ctx={ctx} />
  }
  if (typeof value === 'number') {
    return (
      <div className="fld fld-short">
        <label className="fld-label" htmlFor={id}>{lbl}</label>
        <input id={id} type="number" value={value} onChange={e => onChange(e.target.value === '' ? 0 : Number(e.target.value))} />
      </div>
    )
  }
  if (typeof value === 'boolean') {
    return (
      <label className="fld fld-check">
        <input type="checkbox" checked={value} onChange={e => onChange(e.target.checked)} /> {lbl}
      </label>
    )
  }
  if (Array.isArray(value)) return <ArrayField name={name} label={lbl} value={value} onChange={onChange} ctx={ctx} />
  return <ObjectField name={name} label={lbl} value={value} onChange={onChange} ctx={ctx} />
}

export function Collapsible({ title, sub, thumb, defaultOpen = false, actions, children }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className={`card${open ? ' is-open' : ''}`}>
      <div className="card-head">
        <button type="button" className="card-toggle" aria-expanded={open} onClick={() => setOpen(o => !o)}>
          <span className="chev" aria-hidden="true">›</span>
          {thumb && <span className="card-thumb"><MediaPreview src={thumb} small /></span>}
          <span className="card-title">{title}</span>
          {sub && <span className="card-sub">{sub}</span>}
        </button>
        {actions && <div className="card-actions">{actions}</div>}
      </div>
      {open && <div className="card-body">{children}</div>}
    </div>
  )
}

// A delete button that asks for a second click instead of a pop-up.
export function ConfirmButton({ onConfirm, children = 'Remove', confirmText = 'Click to confirm', className = '' }) {
  const [armed, setArmed] = useState(false)
  useEffect(() => {
    if (!armed) return
    const t = setTimeout(() => setArmed(false), 3500)
    return () => clearTimeout(t)
  }, [armed])
  return (
    <button type="button" className={`btn-icon danger${armed ? ' armed' : ''} ${className}`}
      onClick={() => (armed ? (setArmed(false), onConfirm()) : setArmed(true))}>
      {armed ? confirmText : children}
    </button>
  )
}

function ItemActions({ index, length, onMove, onDuplicate, onRemove }) {
  return (
    <>
      <button type="button" className="btn-icon" title="Move up" aria-label="Move up" disabled={index === 0} onClick={() => onMove(-1)}>↑</button>
      <button type="button" className="btn-icon" title="Move down" aria-label="Move down" disabled={index === length - 1} onClick={() => onMove(1)}>↓</button>
      {onDuplicate && <button type="button" className="btn-icon" title="Duplicate" onClick={onDuplicate}>Copy</button>}
      <ConfirmButton onConfirm={onRemove} />
    </>
  )
}

const move = (arr, i, dir) => {
  const next = arr.slice()
  const j = i + dir
  if (j < 0 || j >= next.length) return arr
  ;[next[i], next[j]] = [next[j], next[i]]
  return next
}

function ArrayField({ name, label, value, onChange, ctx }) {
  const allMedia = value.length > 0 && value.every(v => typeof v === 'string' && MEDIA_VALUE.test(v))
  if (ctx.mediaLists || allMedia) {
    return <MediaGrid label={label} value={value} onChange={onChange} ctx={ctx} />
  }

  // An empty list is treated as a list of text lines
  const stringList = value.every(v => typeof v === 'string')
  const setAt = (i, v) => { const next = value.slice(); next[i] = v; onChange(next) }
  const remove = i => onChange(value.filter((_, j) => j !== i))
  const isServiceList = name === 'related' || (value.length > 0 && value.every(v => ctx.serviceIds.includes(v)))

  if (stringList) {
    return (
      <fieldset className="group">
        <legend>{label}</legend>
        <div className="str-list">
          {value.map((item, i) => (
            <div key={i} className="str-row">
              <div className="str-input">
                <Field name={name} label={`${i + 1}.`} value={item} onChange={v => setAt(i, v)} ctx={isServiceList ? { ...ctx, serviceList: true } : ctx} />
              </div>
              <div className="row-actions">
                <ItemActions index={i} length={value.length} onMove={d => onChange(move(value, i, d))} onRemove={() => remove(i)} />
              </div>
            </div>
          ))}
        </div>
        <button type="button" className="btn-add" onClick={() => onChange([...value, ''])}>+ Add {isServiceList ? 'service' : 'line'}</button>
      </fieldset>
    )
  }

  const simple = value.every(v => v && typeof v === 'object' && !Array.isArray(v) &&
    Object.keys(v).length <= 3 && Object.entries(v).every(([k, x]) => isPrimitive(x) && !isMedia(k, x)))
  const template = value.length ? value[value.length - 1] : {}

  return (
    <fieldset className="group">
      <legend>{label} <span className="count">{value.length}</span></legend>
      <div className="items">
        {value.map((item, i) => {
          const actions = (
            <ItemActions index={i} length={value.length}
              onMove={d => onChange(move(value, i, d))}
              onDuplicate={() => onChange([...value.slice(0, i + 1), structuredClone(item), ...value.slice(i + 1)])}
              onRemove={() => remove(i)} />
          )
          const body = (item && typeof item === 'object' && !Array.isArray(item))
            ? <ObjectFields value={item} onChange={v => setAt(i, v)} ctx={ctx} />
            : <Field name={name} label={`Item ${i + 1}`} value={item} onChange={v => setAt(i, v)} ctx={ctx} />
          return simple
            ? (
              <div key={i} className="card flat">
                <div className="card-head"><span className="card-title muted">{i + 1}</span><div className="card-actions">{actions}</div></div>
                <div className="card-body">{body}</div>
              </div>
            )
            : <Collapsible key={i} title={summarize(item, i)} sub={`#${i + 1}`} thumb={thumbOf(item)} defaultOpen={value.length <= 2} actions={actions}>{body}</Collapsible>
        })}
      </div>
      <button type="button" className="btn-add" onClick={() => onChange([...value, blank(template)])}>+ Add {humanize(name).replace(/s$/, '').toLowerCase() || 'item'}</button>
    </fieldset>
  )
}

function ObjectFields({ value, onChange, ctx }) {
  return (
    <div className="fields">
      {Object.entries(value).map(([k, v]) => (
        <Field key={k} name={k} value={v} ctx={ctx} onChange={nv => onChange({ ...value, [k]: nv })} />
      ))}
    </div>
  )
}

export function MapEntries({ value, onChange, ctx, label }) {
  const [filter, setFilter] = useState('')
  const [newKey, setNewKey] = useState('')
  const keys = Object.keys(value)
  const shown = keys.filter(k => !filter || k.toLowerCase().includes(filter.toLowerCase()) || humanize(k).toLowerCase().includes(filter.toLowerCase()))
  const template = keys.length ? value[keys[keys.length - 1]] : {}
  const slug = newKey.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

  function add() {
    if (!slug || value[slug]) return
    onChange({ ...value, [slug]: blank(template) })
    setNewKey('')
    setFilter(slug)
  }

  return (
    <div className="map">
      {label && <h3 className="map-label">{label}</h3>}
      {keys.length > 6 && (
        <input className="search" type="search" placeholder={`Search ${keys.length} entries…`} value={filter} onChange={e => setFilter(e.target.value)} />
      )}
      <div className="items">
        {shown.map(k => (
          <Collapsible key={k} title={humanize(k)} sub={k} defaultOpen={shown.length === 1}
            actions={<ConfirmButton onConfirm={() => { const next = { ...value }; delete next[k]; onChange(next) }} />}>
            <Field name={k} label="" value={value[k]} ctx={ctx} onChange={nv => onChange({ ...value, [k]: nv })} />
          </Collapsible>
        ))}
        {shown.length === 0 && <p className="muted">No entries match “{filter}”.</p>}
      </div>
      <div className="map-add">
        <input type="text" placeholder="New entry id, e.g. hot-tub-installation" value={newKey} onChange={e => setNewKey(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add() } }} />
        <button type="button" className="btn-add" disabled={!slug || Boolean(value[slug])} onClick={add}>+ Add entry</button>
      </div>
    </div>
  )
}

function ObjectField({ name, label, value, onChange, ctx }) {
  if (isMapLike(value)) return <MapEntries label={label} value={value} onChange={onChange} ctx={ctx} />
  if (!label) return <ObjectFields value={value} onChange={onChange} ctx={ctx} />
  return (
    <fieldset className="group">
      <legend>{label}</legend>
      <ObjectFields value={value} onChange={onChange} ctx={ctx} />
    </fieldset>
  )
}

// Entry point used by the section editor.
export default function FieldEditor({ value, onChange, ctx, map }) {
  if (map) return <MapEntries value={value} onChange={onChange} ctx={ctx} />
  if (Array.isArray(value)) return <ArrayField name="items" label="Items" value={value} onChange={onChange} ctx={ctx} />
  if (value && typeof value === 'object') return <ObjectFields value={value} onChange={onChange} ctx={ctx} />
  return <Field name="value" value={value} onChange={onChange} ctx={ctx} />
}
