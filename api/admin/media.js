// GET /api/admin/media -> { files: [{ url, name, size, uploadedAt }] }  (uploaded media library)
import { requireAdmin } from '../../lib/admin/session.js'
import { listUploads } from '../../lib/admin/media.js'

export default async function handler(req, res) {
  const session = requireAdmin(req, res)
  if (!session) return
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ error: 'Method not allowed' })
  }
  try {
    return res.status(200).json({ files: await listUploads() })
  } catch (err) {
    console.error('admin media list error', err)
    return res.status(500).json({ error: 'Could not load the media library.' })
  }
}
