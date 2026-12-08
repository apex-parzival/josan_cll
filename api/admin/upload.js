// Media uploads for /admin.
// On Vercel the browser uploads straight to Vercel Blob (files of any size, including videos);
// this endpoint only hands out a short-lived upload token to a logged-in staff member.
// Locally (npm run dev) files are written to public/uploads/.
import { handleUpload } from '@vercel/blob/client'
import { requireAdmin } from '../../lib/admin/session.js'
import { mediaMode, ALLOWED_TYPES, MAX_IMAGE_BYTES, MAX_VIDEO_BYTES, saveLocalUpload } from '../../lib/admin/media.js'

export default async function handler(req, res) {
  const session = requireAdmin(req, res)
  if (!session) return
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const mode = mediaMode()
  try {
    if (mode === 'local') {
      const url = await saveLocalUpload(req)
      return res.status(200).json({ url })
    }
    if (mode !== 'blob') {
      return res.status(503).json({ error: 'Uploads are not set up yet: connect a Vercel Blob store to this project.' })
    }
    const result = await handleUpload({
      body: req.body,
      request: req,
      onBeforeGenerateToken: async pathname => {
        if (!/^media\/[\w.-]+$/.test(pathname)) throw new Error('Invalid file name')
        const isVideo = /\.(mp4|webm|mov)$/i.test(pathname)
        return {
          allowedContentTypes: ALLOWED_TYPES,
          maximumSizeInBytes: isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES,
          addRandomSuffix: true
        }
      }
    })
    return res.status(200).json(result)
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Upload failed' })
  }
}
