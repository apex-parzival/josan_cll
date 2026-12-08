// GET    /api/admin/auth  -> { loggedIn, user, mediaMode, storeMode }
// POST   /api/admin/auth  { username, password } -> log in (sets the session cookie)
// DELETE /api/admin/auth  -> log out
import {
  adminConfigured, checkCredentials, startSession, endSession, getSession, noStore,
  clientIp, loginBlocked, recordFailure, clearFailures
} from '../../lib/admin/session.js'
import { storeMode } from '../../lib/admin/store.js'
import { mediaMode } from '../../lib/admin/media.js'

const wait = ms => new Promise(r => setTimeout(r, ms))

export default async function handler(req, res) {
  noStore(res)

  if (req.method === 'GET') {
    const session = getSession(req)
    return res.status(200).json({
      loggedIn: Boolean(session),
      user: session?.u || null,
      configured: adminConfigured(),
      storeMode: storeMode(),
      mediaMode: mediaMode()
    })
  }

  if (req.method === 'POST') {
    if (req.headers['x-admin-request'] !== '1') return res.status(403).json({ error: 'missing_admin_header' })
    if (!adminConfigured()) return res.status(503).json({ error: 'Staff login is not set up yet (ADMIN_USERNAME / ADMIN_PASSWORD).' })
    const ip = clientIp(req)
    const minutes = loginBlocked(ip)
    if (minutes) return res.status(429).json({ error: `Too many failed attempts. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.` })

    const { username, password } = req.body || {}
    if (typeof username !== 'string' || typeof password !== 'string' || !checkCredentials(username.trim(), password)) {
      recordFailure(ip)
      await wait(700)
      return res.status(401).json({ error: 'Wrong username or password.' })
    }
    clearFailures(ip)
    startSession(res, username.trim())
    return res.status(200).json({ loggedIn: true, user: username.trim() })
  }

  if (req.method === 'DELETE') {
    endSession(res)
    return res.status(200).json({ loggedIn: false })
  }

  res.setHeader('Allow', 'GET, POST, DELETE')
  return res.status(405).json({ error: 'Method not allowed' })
}
