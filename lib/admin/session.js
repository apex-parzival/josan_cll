// Single shared staff login for /admin.
//
// Credentials come from environment variables (set them in Vercel → Settings → Environment Variables):
//   ADMIN_USERNAME, ADMIN_PASSWORD   the one staff login
//   ADMIN_SESSION_SECRET            optional; random string used to sign session cookies.
//                                   If unset, a key derived from the password is used, so
//                                   changing the password also logs everyone out.
// Sessions are a signed, HttpOnly cookie scoped to /api/admin. The cookie is dropped when the
// browser closes, and the signed token itself stops working after 12 hours.
import crypto from 'node:crypto'

const COOKIE = 'josan_admin'
const SESSION_HOURS = 12
const isLocalDev = !process.env.VERCEL

function credentials() {
  const username = process.env.ADMIN_USERNAME || (isLocalDev ? 'admin' : '')
  const password = process.env.ADMIN_PASSWORD || (isLocalDev ? 'admin' : '')
  return { username, password }
}

export function adminConfigured() {
  const { username, password } = credentials()
  return Boolean(username && password)
}

function signingKey() {
  if (process.env.ADMIN_SESSION_SECRET) return process.env.ADMIN_SESSION_SECRET
  const { username, password } = credentials()
  return crypto.createHash('sha256').update(`josan-admin:${username}:${password}`).digest('hex')
}

const sha = s => crypto.createHash('sha256').update(String(s)).digest()

export function checkCredentials(username, password) {
  const expected = credentials()
  if (!expected.username || !expected.password) return false
  // Compare fixed-length digests so the check takes the same time whatever was typed
  const userOk = crypto.timingSafeEqual(sha(username), sha(expected.username))
  const passOk = crypto.timingSafeEqual(sha(password), sha(expected.password))
  return userOk && passOk
}

function sign(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const mac = crypto.createHmac('sha256', signingKey()).update(body).digest('base64url')
  return `${body}.${mac}`
}

function verify(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null
  const [body, mac] = token.split('.')
  const expected = crypto.createHmac('sha256', signingKey()).update(body).digest('base64url')
  const a = Buffer.from(mac)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'))
    if (!payload.exp || payload.exp < Date.now()) return null
    return payload
  } catch {
    return null
  }
}

function readCookie(req, name) {
  const header = req.headers?.cookie || ''
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=')
    if (k === name) return decodeURIComponent(v.join('='))
  }
  return null
}

function cookieAttrs(maxAgeSeconds) {
  const secure = isLocalDev ? '' : '; Secure'
  const maxAge = maxAgeSeconds === null ? '' : `; Max-Age=${maxAgeSeconds}`
  return `; Path=/api/admin; HttpOnly; SameSite=Strict${maxAge}${secure}`
}

export function startSession(res, username) {
  const exp = Date.now() + SESSION_HOURS * 3600 * 1000
  res.setHeader('Set-Cookie', `${COOKIE}=${encodeURIComponent(sign({ u: username, exp }))}${cookieAttrs(null)}`)
  return exp
}

export function endSession(res) {
  res.setHeader('Set-Cookie', `${COOKIE}=${cookieAttrs(0)}`)
}

export function getSession(req) {
  return verify(readCookie(req, COOKIE))
}

// Every admin response: never cached, never indexed.
export function noStore(res) {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Robots-Tag', 'noindex, nofollow')
}

// Returns the session, or sends 401/403 and returns null.
// Changes (anything but GET) must also carry the X-Admin-Request header: browsers will not
// send a custom header cross-site without CORS approval, which these endpoints never give.
export function requireAdmin(req, res) {
  noStore(res)
  const session = getSession(req)
  if (!session) {
    res.status(401).json({ error: 'not_logged_in' })
    return null
  }
  if (req.method !== 'GET' && req.headers['x-admin-request'] !== '1') {
    res.status(403).json({ error: 'missing_admin_header' })
    return null
  }
  return session
}

// --- Login throttling (per server instance): 5 failed tries per 15 minutes per IP ---
const attempts = new Map()
const WINDOW_MS = 15 * 60 * 1000
const MAX_FAILS = 5

export function clientIp(req) {
  // Vercel sets x-real-ip itself, so visitors cannot spoof it
  return String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim()
}

export function loginBlocked(ip) {
  const a = attempts.get(ip)
  if (!a) return 0
  if (Date.now() - a.first > WINDOW_MS) { attempts.delete(ip); return 0 }
  return a.count >= MAX_FAILS ? Math.ceil((a.first + WINDOW_MS - Date.now()) / 60000) : 0
}

export function recordFailure(ip) {
  const a = attempts.get(ip)
  if (!a || Date.now() - a.first > WINDOW_MS) attempts.set(ip, { first: Date.now(), count: 1 })
  else a.count++
}

export function clearFailures(ip) {
  attempts.delete(ip)
}
