// Loaded only when a staff member has turned on edit mode (see main.jsx).
// Checks the login, then mounts the editor in a shadow root so the website's CSS and the
// editor's CSS can't affect each other.
import { createRoot } from 'react-dom/client'
import { api } from '../admin/api'
import adminCss from '../admin/admin.css?inline'
import editorCss from './editor.css?inline'
import Editor from './Editor'
import { setHost } from './hittest'
import { loadDraft } from './content'

export const EDIT_FLAG = 'josan-edit'

function mount(render) {
  const host = document.createElement('div')
  host.id = 'josan-editor'
  host.style.cssText = 'position:fixed;inset:0;z-index:2147483000;pointer-events:none;'
  document.body.appendChild(host)
  const shadow = host.attachShadow({ mode: 'open' })
  const style = document.createElement('style')
  // admin.css is written for its own page: scope its page-level rules to the shadow root
  style.textContent = editorCss + '\n' + adminCss.replace(/:root/g, ':host').replace(/(^|\n)body\s*\{/g, '$1:host {') +
    '\n:host { background: none !important; }'
  shadow.appendChild(style)
  const container = document.createElement('div')
  container.className = 'je-root'
  shadow.appendChild(container)
  setHost(host)
  createRoot(container).render(render())
}

export default async function boot() {
  let session
  try { session = await api.session() } catch { return }
  if (!session.loggedIn) {
    sessionStorage.removeItem(EDIT_FLAG)
    // Unsaved edits are kept; tell the person how to get back to them
    if (loadDraft().length) {
      mount(() => (
        <div className="je-expired">
          Your editing login has ended. Your unsaved changes are kept. <a href="/admin">Log in again</a> to finish them.
        </div>
      ))
    }
    return
  }
  mount(() => <Editor session={session} />)
}
