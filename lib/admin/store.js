// Where the editable content files are read from and saved to.
//
// On Vercel: the GitHub repository the site deploys from. Saving a file creates a commit,
// and Vercel's Git integration rebuilds and publishes the site (about 1–2 minutes).
//   GITHUB_TOKEN   fine-grained token with "Contents: read & write" (and "Commit statuses: read")
//                  on the site's repository
//   GITHUB_REPO    optional "owner/name"; defaults to the repo this deployment was built from
//   GITHUB_BRANCH  optional; defaults to the branch this deployment was built from
// Locally (npm run dev): the files on disk, so edits show up straight away.
import fs from 'node:fs/promises'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'

// Every file staff may edit. Nothing outside this list can be read or written.
export const EDITABLE_FILES = {
  'src/content/site.json': 'Site text & media',
  'src/content/service-seo.json': 'Service page headings & SEO',
  'src/content/calgary-facts.json': 'Calgary permit facts',
  'src/content/reviews.json': 'Written reviews',
  'src/content/project-videos.json': 'Project videos',
  'src/content/blog-posts.json': 'Blog guides',
  'src/content/chatbot.json': 'Chatbot',
  'src/services_content_all.json': 'Service page content',
  'src/service_galleries_map.json': 'Gallery photos'
}

export const MAX_FILE_BYTES = 900 * 1024

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')

export function storeMode() {
  if (process.env.GITHUB_TOKEN) return 'github'
  return process.env.VERCEL ? 'unconfigured' : 'local'
}

function repoInfo() {
  const repo = process.env.GITHUB_REPO ||
    (process.env.VERCEL_GIT_REPO_OWNER && process.env.VERCEL_GIT_REPO_SLUG
      ? `${process.env.VERCEL_GIT_REPO_OWNER}/${process.env.VERCEL_GIT_REPO_SLUG}` : '')
  const branch = process.env.GITHUB_BRANCH || process.env.VERCEL_GIT_COMMIT_REF || 'main'
  if (!repo) throw new StoreError(500, 'GITHUB_REPO is not set and this deployment is not linked to a Git repository.')
  return { repo, branch }
}

export class StoreError extends Error {
  constructor(status, message) { super(message); this.status = status }
}

async function gh(url, options = {}) {
  const res = await fetch(`https://api.github.com${url}`, {
    ...options,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'site-admin',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers
    }
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    if (res.status === 409 || (res.status === 422 && /sha/i.test(data.message || ''))) {
      throw new StoreError(409, 'This content was changed somewhere else since you opened it. Reload it, then make your edit again.')
    }
    if (res.status === 401 || res.status === 403) {
      throw new StoreError(502, `GitHub refused the request (${res.status}). Check that GITHUB_TOKEN is valid and can write to this repository.`)
    }
    throw new StoreError(502, `GitHub error ${res.status}: ${data.message || 'unknown error'}`)
  }
  return data
}

const localVersion = text => crypto.createHash('sha1').update(text).digest('hex')

// Returns { data, version }. `version` must be sent back when saving.
export async function readContent(file) {
  if (!EDITABLE_FILES[file]) throw new StoreError(400, 'This file cannot be edited.')
  const mode = storeMode()
  if (mode === 'github') {
    const { repo, branch } = repoInfo()
    const meta = await gh(`/repos/${repo}/contents/${file}?ref=${encodeURIComponent(branch)}`)
    const text = Buffer.from(meta.content || '', 'base64').toString('utf8')
    return { data: JSON.parse(text), version: meta.sha }
  }
  if (mode === 'local') {
    const text = await fs.readFile(path.join(projectRoot, file), 'utf8')
    return { data: JSON.parse(text), version: localVersion(text) }
  }
  throw new StoreError(500, 'Saving is not set up yet: add GITHUB_TOKEN in the Vercel project settings.')
}

// Saves the file and returns { version, commit }.
export async function writeContent(file, data, version, message) {
  if (!EDITABLE_FILES[file]) throw new StoreError(400, 'This file cannot be edited.')
  const text = JSON.stringify(data, null, 2) + '\n'
  if (Buffer.byteLength(text) > MAX_FILE_BYTES) throw new StoreError(413, 'This content is too large to save in one go.')
  const mode = storeMode()
  if (mode === 'github') {
    const { repo, branch } = repoInfo()
    const result = await gh(`/repos/${repo}/contents/${file}`, {
      method: 'PUT',
      body: JSON.stringify({
        message,
        content: Buffer.from(text).toString('base64'),
        sha: version,
        branch
      })
    })
    return { version: result.content.sha, commit: result.commit.sha }
  }
  if (mode === 'local') {
    const abs = path.join(projectRoot, file)
    const current = await fs.readFile(abs, 'utf8')
    if (version && localVersion(current) !== version) {
      throw new StoreError(409, 'This content was changed somewhere else since you opened it. Reload it, then make your edit again.')
    }
    await fs.writeFile(abs, text)
    return { version: localVersion(text), commit: null }
  }
  throw new StoreError(500, 'Saving is not set up yet: add GITHUB_TOKEN in the Vercel project settings.')
}

// Publishing progress for a saved commit, from the statuses Vercel reports to GitHub.
// Returns 'pending' | 'success' | 'failure' | 'unknown'.
export async function publishState(commit) {
  if (storeMode() !== 'github' || !/^[0-9a-f]{40}$/.test(commit || '')) return 'unknown'
  const { repo } = repoInfo()
  const status = await gh(`/repos/${repo}/commits/${commit}/status`)
  const vercel = (status.statuses || []).filter(s => /vercel/i.test(s.context || ''))
  if (!vercel.length) return status.total_count ? status.state : 'pending'
  if (vercel.some(s => s.state === 'failure' || s.state === 'error')) return 'failure'
  if (vercel.every(s => s.state === 'success')) return 'success'
  return 'pending'
}
