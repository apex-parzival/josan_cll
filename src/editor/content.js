// Content registry for on-page editing.
// These are the same JSON module objects the website renders from, so changing a value
// here and asking the app to re-render shows the edit on the page straight away.
import site from '../content/site.json'
import posts from '../content/blog-posts.json'
import videos from '../content/project-videos.json'
import reviews from '../content/reviews.json'
import facts from '../content/calgary-facts.json'
import chatbot from '../content/chatbot.json'
import serviceSeo from '../content/service-seo.json'
import services from '../services_content_all.json'
import galleries from '../service_galleries_map.json'
import { ALL_SECTIONS } from '../admin/sections'

// alias -> { file in the repo, live data object }. Aliases are used by data-edit-scope / data-edit-list.
export const FILES = {
  site: { file: 'src/content/site.json', data: site },
  posts: { file: 'src/content/blog-posts.json', data: posts },
  videos: { file: 'src/content/project-videos.json', data: videos },
  reviews: { file: 'src/content/reviews.json', data: reviews },
  facts: { file: 'src/content/calgary-facts.json', data: facts },
  chatbot: { file: 'src/content/chatbot.json', data: chatbot },
  seo: { file: 'src/content/service-seo.json', data: serviceSeo },
  services: { file: 'src/services_content_all.json', data: services },
  galleries: { file: 'src/service_galleries_map.json', data: galleries }
}

export const MEDIA_VALUE = /\.(webp|png|jpe?g|gif|avif|svg|mp4|webm|mov)(\?.*)?$/i
export const isVideo = src => /\.(mp4|webm|mov)(\?.*)?$/i.test(src || '')

// Keys whose values are ids, dates or settings rather than visible text
const SKIP_KEYS = new Set(['id', 'slug', 'service', 'related', 'tag', 'size', 'href', 'url', 'published', 'updated',
  'checked', 'uploadDate', 'duration', 'next', 'flow', 'step', 'type', 'action', 'icon', 'mapAddress'])

export const getAt = (obj, path) => path.reduce((o, k) => (o == null ? o : o[k]), obj)
export function setAt(obj, path, value) {
  const parent = getAt(obj, path.slice(0, -1))
  if (parent != null) parent[path[path.length - 1]] = value
}

// Text key: ignore whitespace (line breaks render as <br>) and trailing punctuation
// (service-page headings get a "?" added when shown).
export const textKey = s => String(s).replace(/\s+/g, '').replace(/[?.!:]+$/, '')

export function mediaKey(src) {
  if (!src) return ''
  try {
    const u = new URL(src, location.origin)
    if (u.origin === location.origin) return decodeURIComponent(u.pathname)
    return u.href
  } catch {
    return String(src)
  }
}

// Index every visible string and media path: key -> [{ alias, path, value, kind }]
let index = null
export function getIndex() {
  if (index) return index
  const text = new Map()
  const media = new Map()
  const longValues = []
  let order = 0
  const add = (map, key, entry) => {
    if (!map.has(key)) map.set(key, [])
    map.get(key).push(entry)
  }
  const walk = (alias, node, path) => {
    if (Array.isArray(node)) return node.forEach((v, i) => walk(alias, v, [...path, i]))
    if (node && typeof node === 'object') {
      for (const [k, v] of Object.entries(node)) if (!SKIP_KEYS.has(k)) walk(alias, v, [...path, k])
      return
    }
    if (typeof node === 'number') {
      // Only the counters in the top banner are visible numbers
      if (path[path.length - 1] === 'number') add(text, String(node), { alias, path, value: node, kind: 'number', order: order++ })
      return
    }
    if (typeof node !== 'string' || !node.trim()) return
    if (MEDIA_VALUE.test(node.trim())) {
      add(media, mediaKey(node.trim()), { alias, path, value: node, kind: 'media', order: order++ })
      return
    }
    const key = textKey(node)
    if (key.length < 2 || node.includes('{')) return
    const entry = { alias, path, value: node, kind: 'text', order: order++ }
    add(text, key, entry)
    if (node.trim().length >= 6) longValues.push(entry)
  }
  for (const [alias, { data }] of Object.entries(FILES)) walk(alias, data, [])
  // Longest first, so a substring search picks the most specific value
  longValues.sort((a, b) => b.value.length - a.value.length)
  index = { text, media, longValues }
  return index
}
export function resetIndex() { index = null }

// Which admin menu item a value belongs to, for the "Where" line in the editor
export function describe(alias, path) {
  const file = FILES[alias]?.file
  let best = null
  for (const s of ALL_SECTIONS) {
    if (s.file !== file) continue
    const prefix = s.map ? [] : s.path
    if (prefix.every((k, i) => path[i] === k) && (!best || prefix.length > best.len)) best = { s, len: prefix.length }
  }
  if (!best) return ''
  return `${best.s.group} → ${best.s.label}`
}

export const contentChanged = () => {
  resetIndex()
  window.dispatchEvent(new Event('josan:content-updated'))
}

// ---- Change list (kept in localStorage so a reload doesn't lose unsaved edits) ----
const DRAFT_KEY = 'josan-edit-draft'
const PUBLISHED_KEY = 'josan-edit-published'

export function loadDraft() {
  try { return JSON.parse(localStorage.getItem(DRAFT_KEY)) || [] } catch { return [] }
}
export function storeDraft(ops) {
  if (ops.length) localStorage.setItem(DRAFT_KEY, JSON.stringify(ops))
  else localStorage.removeItem(DRAFT_KEY)
}

// Recently published changes are re-applied after a reload until the rebuilt site is live.
export function loadPublished() {
  try {
    const list = JSON.parse(localStorage.getItem(PUBLISHED_KEY)) || []
    return list.filter(p => Date.now() - p.at < 15 * 60 * 1000)
  } catch { return [] }
}
export function storePublished(list) {
  if (list.length) localStorage.setItem(PUBLISHED_KEY, JSON.stringify(list))
  else localStorage.removeItem(PUBLISHED_KEY)
}

// Apply one change to a data object. Ops:
//   { op: 'set', alias, path, value }
//   { op: 'add', alias, path, items }      add photos to a list (skips ones already there)
//   { op: 'remove', alias, path, value }   remove a photo from a list
export function applyOp(data, o) {
  if (o.op === 'set') {
    setAt(data, o.path, o.value)
  } else if (o.op === 'add') {
    let list = getAt(data, o.path)
    if (!Array.isArray(list)) { list = []; setAt(data, o.path, list) }
    for (const item of o.items) if (!list.includes(item)) list.push(item)
  } else if (o.op === 'remove') {
    const list = getAt(data, o.path)
    if (Array.isArray(list)) {
      const i = list.indexOf(o.value)
      if (i >= 0) list.splice(i, 1)
    }
  }
}

export function applyToPage(ops) {
  for (const o of ops) {
    const entry = FILES[o.alias]
    if (entry) applyOp(entry.data, o)
  }
  if (ops.length) contentChanged()
}

// Merge a new op into the list: a later 'set' on the same path replaces the earlier one.
export function mergeOp(ops, o) {
  if (o.op === 'set') {
    const same = x => x.op === 'set' && x.alias === o.alias && JSON.stringify(x.path) === JSON.stringify(o.path)
    const prev = ops.find(same)
    const before = prev ? prev.before : o.before
    const rest = ops.filter(x => !same(x))
    return before === o.value ? rest : [...rest, { ...o, before }]
  }
  return [...ops, o]
}
