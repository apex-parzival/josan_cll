// Small client for the /api/admin endpoints.
async function request(method, url, body) {
  const res = await fetch(url, {
    method,
    credentials: 'same-origin',
    headers: {
      'X-Admin-Request': '1',
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {})
    },
    body: body !== undefined ? JSON.stringify(body) : undefined
  })
  let data = {}
  try { data = await res.json() } catch { /* empty body */ }
  if (!res.ok) {
    const err = new Error(typeof data.error === 'string' ? data.error : `Request failed (${res.status})`)
    err.status = res.status
    throw err
  }
  return data
}

export const api = {
  session: () => request('GET', '/api/admin/auth'),
  login: (username, password) => request('POST', '/api/admin/auth', { username, password }),
  logout: () => request('DELETE', '/api/admin/auth'),
  load: file => request('GET', `/api/admin/content?file=${encodeURIComponent(file)}`),
  save: (file, data, version, summary) => request('PUT', '/api/admin/content', { file, data, version, summary }),
  publishState: commit => request('GET', `/api/admin/content?status=${encodeURIComponent(commit)}`),
  uploads: () => request('GET', '/api/admin/media'),
  siteAssets: async () => {
    const res = await fetch('/admin/assets.json', { cache: 'no-cache' })
    return res.ok ? res.json() : []
  }
}
