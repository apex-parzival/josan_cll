// Uploads one image or video and resolves to its public URL.
// Large photos are resized in the browser first (max 2400px, WebP) so pages stay fast.
const MAX_EDGE = 2400
const COMPRESS_OVER_BYTES = 1.5 * 1024 * 1024

export const ACCEPT = 'image/jpeg,image/png,image/webp,image/gif,image/avif,video/mp4,video/webm,video/quicktime'

function safeName(name) {
  const dot = name.lastIndexOf('.')
  const ext = dot > 0 ? name.slice(dot).toLowerCase().replace(/[^.a-z0-9]/g, '') : ''
  const base = (dot > 0 ? name.slice(0, dot) : name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'file'
  return base + ext
}

async function maybeCompress(file) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file
  let bitmap
  try { bitmap = await createImageBitmap(file) } catch { return file }
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height))
  if (scale === 1 && file.size <= COMPRESS_OVER_BYTES) { bitmap.close?.(); return file }
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close?.()
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', 0.85))
  if (!blob || blob.type !== 'image/webp' || blob.size >= file.size) return file
  return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.webp', { type: 'image/webp' })
}

export async function uploadMedia(file, mediaMode, onProgress = () => {}) {
  if (!ACCEPT.split(',').includes(file.type)) {
    throw new Error(`${file.name}: only JPG, PNG, WebP, GIF, AVIF images and MP4, WebM or MOV videos can be uploaded.`)
  }
  const prepared = await maybeCompress(file)
  const name = safeName(prepared.name)

  if (mediaMode === 'blob') {
    const { upload } = await import('@vercel/blob/client')
    const blob = await upload(`media/${name}`, prepared, {
      access: 'public',
      handleUploadUrl: '/api/admin/upload',
      headers: { 'X-Admin-Request': '1' },
      contentType: prepared.type,
      multipart: prepared.size > 8 * 1024 * 1024,
      onUploadProgress: e => onProgress(Math.round(e.percentage))
    })
    return blob.url
  }

  if (mediaMode === 'local') {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest()
      xhr.open('POST', '/api/admin/upload')
      xhr.setRequestHeader('X-Admin-Request', '1')
      xhr.setRequestHeader('Content-Type', prepared.type)
      xhr.setRequestHeader('X-File-Name', encodeURIComponent(name))
      xhr.upload.onprogress = e => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100))
      xhr.onload = () => {
        let data = {}
        try { data = JSON.parse(xhr.responseText) } catch { /* ignore */ }
        if (xhr.status >= 200 && xhr.status < 300 && data.url) resolve(data.url)
        else reject(new Error(data.error || `Upload failed (${xhr.status})`))
      }
      xhr.onerror = () => reject(new Error('Upload failed: network error'))
      xhr.send(prepared)
    })
  }

  throw new Error('Uploads are not set up yet: connect a Vercel Blob store to the project.')
}
