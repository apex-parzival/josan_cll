# Josan Construction & Landscaping website

React 19 + Vite site for josancll.ca, hosted on Vercel (domain DNS at GoDaddy).

```
npm install
npm run dev      # local site at http://localhost:5173, staff admin at /admin/
npm run build    # vite build + prerender every page to static HTML (scripts/prerender.mjs)
```

## How content works

All text and media shown on the site live in JSON files, not in the components:

| File | What it holds |
| --- | --- |
| `src/content/site.json` | Business details, home page sections, menu, footer, contact section, page headings, SEO titles |
| `src/services_content_all.json` | Service page text and main photo (one entry per `/services/<id>` page) |
| `src/content/service-seo.json` | Service page H1, title and meta description |
| `src/content/calgary-facts.json` | Calgary permit facts + related services |
| `src/content/reviews.json`, `src/content/project-videos.json` | Reviews page |
| `src/content/blog-posts.json` | Guides at `/blog/<slug>` |
| `src/service_galleries_map.json` | Gallery photos per service |
| `src/content/chatbot.json` | Chatbot answers and flows |

Adding a key to `services_content_all.json` creates a new service page; adding a post creates a new guide.

## Staff admin (`/admin`)

One shared staff login can edit everything above, including uploading photos and videos.
Saving commits the changed JSON file to GitHub; Vercel then rebuilds and the live site
updates in about 1–2 minutes. Every save is a normal git commit, so it can be reverted.

Code: `admin/index.html` + `src/admin/` (UI), `api/admin/*` (Vercel functions), `lib/admin/*` (login, GitHub, media).

### Editing on the page (the default after login)

Logging in at `/admin` (or the footer's "Staff login") opens the website itself in edit mode:
hover shows a green box on anything editable, clicking text opens a small text box, clicking a
photo or video lets you upload a new one or pick from the library, and gallery grids get an
"＋ Add photos" button. A toolbar at the bottom has "Save & publish", "Undo all", an
"Editing on/off" switch (off = links and buttons work normally) and "More settings", which
opens the form-based admin for things that aren't visible on the page (Google titles, chatbot).

How it works (`src/editor/`): `main.jsx` loads the editor only when the `josan-edit` flag is set in
sessionStorage (edit mode lasts for one browser tab; "Exit editing" or a new tab shows the normal site),
so visitors never download it. The editor matches the clicked text or image
against the values in the content JSON files (`content.js`, `hittest.js`); `data-edit-scope`
attributes on page sections tell it which part of which file a section shows, and
`data-edit-list` marks photo grids that accept new photos. Edits change the content objects in
place and re-render the app; unsaved edits are kept in localStorage. Saving loads the latest
file from GitHub, applies the edits to it and commits it through the same `/api/admin/content` API.

### Setup on Vercel (Project → Settings → Environment Variables)

| Variable | Value |
| --- | --- |
| `ADMIN_USERNAME` | the staff username |
| `ADMIN_PASSWORD` | a long, unique password (changing it logs everyone out) |
| `ADMIN_SESSION_SECRET` | optional: random string used to sign login cookies |
| `GITHUB_TOKEN` | fine-grained GitHub token for this repo only: **Contents: Read and write**, **Commit statuses: Read-only** |
| `GITHUB_REPO` | optional `owner/name`; defaults to the repo the deployment was built from |
| `GITHUB_BRANCH` | optional; defaults to the branch the deployment was built from |

Media uploads: Project → Storage → create a **Blob** store with **public** access and connect it
to the project (this adds `BLOB_READ_WRITE_TOKEN`). Uploaded files are stored there, not in git.
Redeploy after changing environment variables.

### Local testing

`npm run dev` runs the same API handlers inside Vite. Without `GITHUB_TOKEN`, saves are written
straight to the JSON files on disk and uploads go to `public/uploads/` (git-ignored). The local
login is `admin` / `admin` unless `ADMIN_USERNAME` / `ADMIN_PASSWORD` are set in `.env.local`.
