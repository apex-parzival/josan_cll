// Media storage for /admin uploads.
// On Vercel: a public Vercel Blob store connected to the project (it sets BLOB_READ_WRITE_TOKEN).
// Locally (npm run dev): files are written to public/uploads/.
import fs from 'node:fs/promises'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { list } from '@vercel/blob'

export const ALLOWED_TYPES = [
  'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif',
  'video/mp4', 'video/webm', 'video/quicktime'
]
export const MAX_IMAGE_BYTES = 25 * 1024 * 1024
export const MAX_VIDEO_BYTES = 500 * 1024 * 1024

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const localDir = path.join(projectRoot, 'public', 'uploads')

export function mediaMode() {
  if (process.env.BLOB_READ_WRITE_TOKEN) return 'blob'
  return process.env.VERCEL ? 'unconfigured' : 'local'
}

export async function listUploads() {
  const mode = mediaMode()
  if (mode === 'blob') {
    const files = []
    let cursor
    do {
      const page = await list({ prefix: 'media/', limit: 1000, cursor })
      for (const b of page.blobs) {
        files.push({ url: b.url, name: b.pathname.replace(/^media\//, ''), size: b.size, uploadedAt: b.uploadedAt })
      }
      cursor = page.hasMore ? page.cursor : undefined
    } while (cursor && files.length < 5000)
    return files.sort((a, b) => String(b.uploadedAt).localeCompare(String(a.uploadedAt)))
  }
  if (mode === 'local') {
    const names = await fs.readdir(localDir).catch(() => [])
    const files = await Promise.all(names.map(async name => {
      const stat = await fs.stat(path.join(localDir, name))
      return { url: `/uploads/${name}`, name, size: stat.size, uploadedAt: stat.mtime.toISOString() }
    }))
    return files.sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt))
  }
  return []
}

// Local development only: the browser POSTs the raw file with X-File-Name / Content-Type headers.
export async function saveLocalUpload(req) {
  const type = String(req.headers['content-type'] || '').split(';')[0]
  if (!ALLOWED_TYPES.includes(type)) throw new Error('This file type is not supported.')
  const limit = type.startsWith('video/') ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > limit) throw new Error('This file is too large.')
    chunks.push(chunk)
  }
  const original = decodeURIComponent(String(req.headers['x-file-name'] || 'upload'))
  const ext = path.extname(original).toLowerCase().replace(/[^.a-z0-9]/g, '')
  const base = path.basename(original, path.extname(original)).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'file'
  const name = `${base}-${crypto.randomBytes(4).toString('hex')}${ext}`
  await fs.mkdir(localDir, { recursive: true })
  await fs.writeFile(path.join(localDir, name), Buffer.concat(chunks))
  return `/uploads/${name}`
}
