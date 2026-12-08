// Calgary homeowner guides published at /blog/<slug>.
// The posts themselves live in src/content/blog-posts.json (editable from /admin).
// Every regulatory fact links to its City of Calgary (or other official) source and the
// date it was checked. Re-check sources at least yearly and update `updated`.
// Shared by BlogIndex/BlogPost (HTML), seoConfig (meta + BlogPosting schema),
// scripts/prerender.mjs (routes/sitemap) and scripts/markdown-export.mjs (/llm/pages/*.md).
import POSTS from '../content/blog-posts.json'

export { POSTS }

export function getPost(slug) {
  return POSTS.find(p => p.slug === slug) || null
}

// Posts that mention a service, used for "Helpful guides" on service pages.
export function postsForService(serviceId) {
  return POSTS.filter(p => (p.related || []).includes(serviceId))
}
