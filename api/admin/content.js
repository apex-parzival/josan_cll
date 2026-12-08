// GET /api/admin/content?file=src/content/site.json  -> { data, version }
// PUT /api/admin/content  { file, data, version, summary } -> { version, commit }
// GET /api/admin/content?status=<commit sha>          -> { state }  (publishing progress)
import { requireAdmin } from '../../lib/admin/session.js'
import { readContent, writeContent, publishState, EDITABLE_FILES, StoreError } from '../../lib/admin/store.js'

function fail(res, err) {
  if (err instanceof StoreError) return res.status(err.status).json({ error: err.message })
  console.error('admin content error', err)
  return res.status(500).json({ error: 'Something went wrong. Please try again.' })
}

const sameShape = (a, b) => Array.isArray(a) === Array.isArray(b) && typeof a === typeof b && a !== null && b !== null

export default async function handler(req, res) {
  const session = requireAdmin(req, res)
  if (!session) return

  try {
    if (req.method === 'GET') {
      if (req.query?.status) return res.status(200).json({ state: await publishState(String(req.query.status)) })
      const file = String(req.query?.file || '')
      return res.status(200).json(await readContent(file))
    }

    if (req.method === 'PUT') {
      const { file, data, version, summary } = req.body || {}
      if (!EDITABLE_FILES[file]) return res.status(400).json({ error: 'This file cannot be edited.' })
      if (typeof data !== 'object' || data === null) return res.status(400).json({ error: 'Nothing to save.' })
      // Guard against saving something structurally different from what is there now
      const current = await readContent(file)
      if (!sameShape(current.data, data)) return res.status(400).json({ error: 'The content is not in the expected format.' })
      const what = String(summary || EDITABLE_FILES[file]).replace(/[\r\n]+/g, ' ').slice(0, 80)
      const result = await writeContent(file, data, version, `Admin: update ${what}\n\nEdited by "${session.u}" in the website admin (/admin).`)
      return res.status(200).json(result)
    }

    res.setHeader('Allow', 'GET, PUT')
    return res.status(405).json({ error: 'Method not allowed' })
  } catch (err) {
    return fail(res, err)
  }
}
