// Finds which piece of content is under the pointer, and patches the page after an edit.
import { getIndex, textKey, mediaKey, FILES, getAt } from './content'

let hostEl = null
export const setHost = el => { hostEl = el }
const inEditorUi = node => hostEl && (node === hostEl || hostEl.contains(node))

const MAX_TEXT = 4000

function caretNode(x, y) {
  if (document.caretRangeFromPoint) {
    const r = document.caretRangeFromPoint(x, y)
    return r ? r.startContainer : null
  }
  if (document.caretPositionFromPoint) {
    const p = document.caretPositionFromPoint(x, y)
    return p ? p.offsetNode : null
  }
  return null
}

function pointInRects(rects, x, y, pad = 2) {
  for (const r of rects) {
    if (x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad) return true
  }
  return false
}

function textNodeUnder(x, y) {
  const node = caretNode(x, y)
  if (!node || node.nodeType !== Node.TEXT_NODE || !node.data.trim() || inEditorUi(node)) return null
  const range = document.createRange()
  range.selectNodeContents(node)
  return pointInRects(range.getClientRects(), x, y) ? node : null
}

const isVisible = el => {
  const cs = getComputedStyle(el)
  return cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.15
}

// Scopes (data-edit-scope="site:home.hero services:sod") from the nearest ancestors outward
function scopesFor(node) {
  const out = []
  let el = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement
  while (el) {
    const s = el.getAttribute?.('data-edit-scope')
    if (s) {
      for (const part of s.split(/\s+/)) {
        const [alias, rest = ''] = part.split(':')
        out.push({ el, alias, prefix: rest ? rest.split('.').map(k => (/^\d+$/.test(k) ? Number(k) : k)) : [] })
      }
    }
    el = el.parentElement
  }
  return out
}

const startsWith = (path, prefix) => prefix.every((k, i) => String(path[i]) === String(k))

// Narrow several candidates down to one: prefer the nearest scope, then match by position on the page.
function pick(candidates, targetNode, sameKey) {
  if (candidates.length === 1) return candidates[0]
  let list = candidates
  let root = document.body
  for (const s of scopesFor(targetNode)) {
    const inScope = candidates.filter(c => c.alias === s.alias && startsWith(c.path, s.prefix))
    if (inScope.length) { list = inScope; root = s.el; break }
  }
  if (list.length === 1) return list[0]
  // k-th occurrence on the page -> k-th value in file order (wraps for repeated strips like the marquee)
  const occurrences = []
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const seen = new Set()
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const t = resolveTextTarget(n, true)
    if (t && sameKey(t) && !seen.has(t.node)) { seen.add(t.node); occurrences.push(t.node) }
  }
  const k = Math.max(0, occurrences.indexOf(targetNode))
  const sorted = list.slice().sort((a, b) => a.order - b.order)
  return sorted[k % sorted.length]
}

// For a text node: the node itself, an ancestor whose whole text is one value, or a value inside the node.
function resolveTextTarget(node, keyOnly = false) {
  const { text, longValues } = getIndex()
  const own = textKey(node.data)
  if (text.has(own)) return { type: 'text', node, key: own }
  let el = node.parentElement
  for (let depth = 0; el && depth < 4; depth++, el = el.parentElement) {
    if (inEditorUi(el) || el === document.body) break
    const content = el.textContent
    if (content.length > MAX_TEXT) break
    const key = textKey(content)
    if (text.has(key)) return { type: 'element', node: el, key }
  }
  if (keyOnly) return null
  // A value inside longer text, e.g. "We speak {languages}"
  const data = node.data
  const hit = longValues.find(v => data.includes(v.value.trim()))
  if (hit) return { type: 'substring', node, key: textKey(hit.value), value: hit.value.trim() }
  return null
}

// Elements can name their value exactly: data-edit-path="site:home.hero.stats.0.number".
// Used where the text on screen isn't a plain copy of the value (animated counters, "+" signs).
function pathTargetAt(x, y) {
  const top = document.elementFromPoint(x, y)
  const el = top && !inEditorUi(top) ? top.closest('[data-edit-path]') : null
  if (!el) return null
  const [alias, rest = ''] = el.getAttribute('data-edit-path').split(':')
  const path = rest.split('.').map(k => (/^\d+$/.test(k) ? Number(k) : k))
  const data = FILES[alias]?.data
  const value = data ? getAt(data, path) : undefined
  if (value == null || typeof value === 'object') return null
  const entry = { alias, path, value, kind: typeof value === 'number' ? 'number' : 'text', order: 0 }
  return { type: 'element', node: el, key: textKey(value), entry }
}

function textTargetAt(x, y) {
  const exact = pathTargetAt(x, y)
  if (exact) return exact
  const node = textNodeUnder(x, y)
  let t = node ? resolveTextTarget(node) : null
  if (!t) {
    // Buttons and some inline elements don't report a text caret: try the element itself
    const top = document.elementFromPoint(x, y)
    let el = top
    for (let depth = 0; el && depth < 3 && !inEditorUi(el) && el !== document.body; depth++, el = el.parentElement) {
      const content = el.textContent
      if (!content.trim() || content.length > MAX_TEXT) break
      const key = textKey(content)
      if (getIndex().text.has(key)) {
        // Only when the pointer is on the words themselves, not elsewhere on a covering layer
        const range = document.createRange()
        range.selectNodeContents(el)
        if (pointInRects(range.getClientRects(), x, y, 4)) t = { type: 'element', node: el, key }
        break
      }
    }
  }
  if (!t) return null
  const { text } = getIndex()
  const candidates = t.type === 'substring'
    ? text.get(t.key).filter(c => c.value.trim() === t.value)
    : text.get(t.key)
  if (!candidates?.length) return null
  const sameKey = o => o.key === t.key
  const entry = pick(candidates, t.node, sameKey)
  return { ...t, entry }
}

// Media sources on an element: <img>, <video> (+ poster), CSS background images
function mediaSources(el) {
  const out = []
  if (el.tagName === 'IMG') out.push({ attr: 'src', src: el.getAttribute('src') })
  if (el.tagName === 'VIDEO') {
    const src = el.getAttribute('src') || el.querySelector('source')?.getAttribute('src')
    if (src) out.push({ attr: 'video', src })
    if (el.getAttribute('poster')) out.push({ attr: 'poster', src: el.getAttribute('poster') })
  }
  const bg = el.style?.backgroundImage || getComputedStyle(el).backgroundImage
  if (bg && bg !== 'none') {
    const m = bg.match(/url\((['"]?)(.*?)\1\)/)
    if (m) out.push({ attr: 'background', src: m[2] })
  }
  return out
}

const INTERACTIVE = 'a, button, input, textarea, select, label, summary, [role="button"], [role="tab"]'

function mediaTargetAt(x, y) {
  const { media } = getIndex()
  for (const el of document.elementsFromPoint(x, y)) {
    if (inEditorUi(el) || el === document.documentElement || el === document.body) continue
    const cs = getComputedStyle(el)
    if (isVisible(el)) {
      const found = []
      for (const s of mediaSources(el)) {
        const list = media.get(mediaKey(s.src))
        if (list?.length) found.push({ ...s, entry: pick(list, el, () => false) })
      }
      if (found.length) return { type: 'media', node: el, items: found }
    }
    // Don't look through things that sit on top: links/buttons (the click is meant for them),
    // fixed bars like the menu, and solid backgrounds
    if (el.matches(INTERACTIVE)) return null
    if (cs.position === 'fixed' || cs.position === 'sticky') return null
    const bg = cs.backgroundColor.match(/rgba?\(([^)]+)\)/)
    if (bg) {
      const parts = bg[1].split(/[\s,/]+/).filter(Boolean)
      const alpha = parts.length > 3 ? Number(parts[3]) : 1
      if (alpha >= 0.95) return null
    }
  }
  return null
}

export function targetAt(x, y) {
  return textTargetAt(x, y) || mediaTargetAt(x, y)
}

export function targetRect(t) {
  if (t.node.nodeType === Node.TEXT_NODE) {
    const r = document.createRange()
    r.selectNodeContents(t.node)
    return r.getBoundingClientRect()
  }
  return t.node.getBoundingClientRect()
}

// ---- Patch the page right away (the app re-render takes care of most, this covers the rest) ----
export function patchText(t, oldValue, newValue) {
  const next = String(newValue)
  if (!t.node.isConnected) return
  if (t.type === 'text') {
    t.node.data = next
  } else if (t.type === 'substring') {
    t.node.data = t.node.data.replace(String(oldValue).trim(), next.trim())
  } else {
    // Only change text nodes, never the element structure React manages
    const walker = document.createTreeWalker(t.node, NodeFilter.SHOW_TEXT)
    const nodes = []
    for (let n = walker.nextNode(); n; n = walker.nextNode()) if (n.data.trim()) nodes.push(n)
    const lines = next.split('\n')
    if (nodes.length === lines.length) nodes.forEach((n, i) => { n.data = lines[i] })
    else if (nodes.length) { nodes[0].data = next.replace(/\n/g, ' '); nodes.slice(1).forEach(n => { n.data = '' }) }
  }
}

export function patchMedia(el, attr, url) {
  if (!el.isConnected) return
  if (attr === 'src') { el.removeAttribute('srcset'); el.setAttribute('src', url) }
  else if (attr === 'poster') el.setAttribute('poster', url)
  else if (attr === 'video') {
    const source = el.querySelector('source')
    if (source) source.setAttribute('src', url)
    else el.setAttribute('src', url)
    el.load?.()
  } else if (attr === 'background') el.style.backgroundImage = `url('${url}')`
}

// Lists of photos that can take new uploads: elements marked data-edit-list="galleries:<id>"
export function photoLists() {
  return Array.from(document.querySelectorAll('[data-edit-list]')).filter(el => !inEditorUi(el)).map(el => {
    const [alias, rest = ''] = el.getAttribute('data-edit-list').split(':')
    return { el, alias, key: rest, label: el.getAttribute('data-edit-label') || '' }
  })
}

export const listPath = key => (key && key !== '*' ? [key] : null)
export const listValue = (alias, path) => getAt(FILES[alias].data, path)
