// Vite plugin for the staff admin (/admin).
// - `npm run dev`: runs the real /api/admin/* handlers inside the Vite dev server, so the admin
//   works locally (edits are saved straight to the files on disk; uploads go to public/uploads/).
//   Optional local login: ADMIN_USERNAME / ADMIN_PASSWORD in .env.local (defaults to admin / admin).
// - `npm run build`: writes admin/assets.json, the list of images and videos already in
//   public/assets that staff can pick from in the media library.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { loadEnv } from 'vite'

const MEDIA_EXT = /\.(webp|png|jpe?g|gif|avif|svg|mp4|webm|mov)$/i

function listSiteAssets(root) {
  const base = path.join(root, 'public')
  const out = []
  const walk = dir => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const abs = path.join(dir, entry.name)
      if (entry.isDirectory()) walk(abs)
      else if (MEDIA_EXT.test(entry.name)) {
        const rel = '/' + path.relative(base, abs).split(path.sep).join('/')
        out.push({ url: rel.split('/').map(encodeURIComponent).join('/'), name: rel.replace(/^\/assets\//, '') })
      }
    }
  }
  walk(path.join(base, 'assets'))
  return out.sort((a, b) => a.name.localeCompare(b.name))
}

// Minimal stand-in for Vercel's Node.js request/response helpers.
function adapt(req, res, url) {
  req.query = Object.fromEntries(url.searchParams)
  res.status = code => { res.statusCode = code; return res }
  res.json = obj => {
    if (!res.getHeader('Content-Type')) res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.end(JSON.stringify(obj))
    return res
  }
}

async function readJsonBody(req) {
  const chunks = []
  for await (const c of req) chunks.push(c)
  const text = Buffer.concat(chunks).toString('utf8')
  return text ? JSON.parse(text) : {}
}

export default function adminPlugin() {
  let root = process.cwd()
  let isSsr = false

  return {
    name: 'josan-admin',

    configResolved(config) {
      root = config.root
      isSsr = Boolean(config.build?.ssr)
      // Make server-side settings from .env / .env.local visible to the API handlers in dev
      const env = loadEnv(config.mode, root, '')
      for (const key of ['ADMIN_USERNAME', 'ADMIN_PASSWORD', 'ADMIN_SESSION_SECRET', 'GITHUB_TOKEN', 'GITHUB_REPO', 'GITHUB_BRANCH', 'BLOB_READ_WRITE_TOKEN']) {
        if (env[key] && !process.env[key]) process.env[key] = env[key]
      }
    },

    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url, 'http://localhost')
        if (url.pathname === '/admin/assets.json') {
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          return res.end(JSON.stringify(listSiteAssets(root)))
        }
        const match = url.pathname.match(/^\/api\/admin\/([a-z-]+)$/)
        if (!match) return next()
        const file = path.join(root, 'api', 'admin', `${match[1]}.js`)
        if (!fs.existsSync(file)) return next()
        try {
          adapt(req, res, url)
          if (String(req.headers['content-type'] || '').includes('application/json')) req.body = await readJsonBody(req)
          const mod = await import(`${pathToFileURL(file).href}?t=${fs.statSync(file).mtimeMs}`)
          await mod.default(req, res)
        } catch (err) {
          server.config.logger.error(`[admin] ${err.stack || err}`)
          if (!res.headersSent) res.status(500).json({ error: err.message })
        }
      })
    },

    generateBundle() {
      if (isSsr) return
      this.emitFile({ type: 'asset', fileName: 'admin/assets.json', source: JSON.stringify(listSiteAssets(root)) })
    }
  }
}
