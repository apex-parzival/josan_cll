// Single source of truth for page-level SEO.
// Used by the <SEO /> component (client-side navigation) AND by
// scripts/prerender.mjs (static HTML generated at build time for Google).
import servicesData from '../services_content_all.json'
import { PROJECT_VIDEOS, VIDEOS_UPLOAD_DATE } from './videos.js'
import { POSTS, getPost } from '../blog/posts.js'
import SERVICE_SEO from '../content/service-seo.json'
import { site, absoluteUrl } from '../content/index.js'

export const SITE_URL = 'https://josancll.ca'
export const BUSINESS_NAME = 'Josan Construction & Landscaping LTD'
export const PHONE = '+1 (587) 394-4029'
// Bump when page copy (services JSON, SEO text or Calgary facts) is reviewed/changed.
export const CONTENT_UPDATED = '2026-10-15'
export { servicesData, POSTS }

// Calgary-focused names, titles and descriptions for every service page live in
// src/content/service-seo.json. `h1` is the page heading; `title` is the <title> tag (~60 chars).
export { SERVICE_SEO }

export const SERVICE_IDS = Object.keys(servicesData)

export function getServiceSeo(serviceId) {
  const service = servicesData[serviceId]
  if (!service) return null
  const base = SERVICE_SEO[serviceId] || {}
  const name = base.name || service.title
  return {
    name,
    h1: base.h1 || `${name} in Calgary`,
    title: base.title || `${name} Calgary | Josan Construction`,
    description: base.description ||
      `Expert ${name.toLowerCase()} in Calgary, Airdrie & Chestermere. Call (587) 394-4029 for a free quote today.`
  }
}

// Returns everything a page needs in <head>.
export function getSeo(pathname) {
  const path = (pathname || '/').replace(/\/+$/, '') || '/'

  let title = site.seo.home.title
  let description = site.seo.home.description
  let image = absoluteUrl(SITE_URL, site.seo.defaultImage)
  const breadcrumbs = [{ name: 'Home', item: `${SITE_URL}/` }]
  let found = true

  if (path === '/') {
    // homepage defaults
  } else if (path === '/gallery') {
    title = site.seo.gallery.title
    description = site.seo.gallery.description
    breadcrumbs.push({ name: 'Project Gallery', item: `${SITE_URL}/gallery` })
  } else if (path === '/reviews') {
    title = site.seo.reviews.title
    description = site.seo.reviews.description
    breadcrumbs.push({ name: 'Client Reviews', item: `${SITE_URL}/reviews` })
  } else if (path === '/blog') {
    title = site.seo.blog.title
    description = site.seo.blog.description
    breadcrumbs.push({ name: 'Guides', item: `${SITE_URL}/blog` })
  } else if (path.startsWith('/blog/')) {
    const post = getPost(path.split('/blog/')[1])
    if (post) {
      title = `${post.title} | Josan`
      description = post.description
      image = absoluteUrl(SITE_URL, post.image)
      breadcrumbs.push({ name: 'Guides', item: `${SITE_URL}/blog` })
      breadcrumbs.push({ name: post.title, item: `${SITE_URL}/blog/${post.slug}` })
    } else {
      found = false
    }
  } else if (path.startsWith('/services/')) {
    const serviceId = path.split('/services/')[1]
    const seo = getServiceSeo(serviceId)
    if (seo) {
      title = seo.title
      description = seo.description
      image = absoluteUrl(SITE_URL, servicesData[serviceId].image || site.seo.defaultImage)
      breadcrumbs.push({ name: 'Services', item: `${SITE_URL}/#services` })
      breadcrumbs.push({ name: seo.name, item: `${SITE_URL}/services/${serviceId}` })
    } else {
      found = false
    }
  } else {
    found = false
  }

  if (!found) {
    title = 'Page Not Found | Josan Construction & Landscaping'
    description = 'Sorry, that page could not be found. Explore our Calgary landscaping and construction services.'
  }

  const canonical = path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`

  const jsonLd = []
  if (found && breadcrumbs.length > 1) {
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs.map((b, idx) => ({
        '@type': 'ListItem', position: idx + 1, name: b.name, item: b.item
      }))
    })
  }

  if (found && path.startsWith('/blog/')) {
    const post = getPost(path.split('/blog/')[1])
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: post.h1,
      description: post.description,
      image: absoluteUrl(SITE_URL, post.image),
      datePublished: post.published,
      dateModified: post.updated,
      inLanguage: 'en-CA',
      mainEntityOfPage: canonical,
      author: { '@type': 'Organization', name: BUSINESS_NAME, url: `${SITE_URL}/` },
      publisher: { '@id': `${SITE_URL}/#organization` }
    })
  }

  if (found && path === '/reviews') {
    PROJECT_VIDEOS.forEach(v => jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'VideoObject',
      name: v.title,
      description: v.text,
      thumbnailUrl: absoluteUrl(SITE_URL, v.thumbnailUrl),
      contentUrl: absoluteUrl(SITE_URL, v.videoUrl),
      uploadDate: `${VIDEOS_UPLOAD_DATE}T00:00:00-06:00`,
      duration: v.duration,
      publisher: { '@id': `${SITE_URL}/#organization` }
    }))
  }

  if (found && path.startsWith('/services/')) {
    const serviceId = path.split('/services/')[1]
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: getServiceSeo(serviceId).name,
      serviceType: getServiceSeo(serviceId).name,
      url: canonical,
      areaServed: ['Calgary', 'Airdrie', 'Chestermere', 'Cochrane', 'Okotoks'].map(n => ({ '@type': 'City', name: n })),
      provider: { '@id': `${SITE_URL}/#organization` }
    })
  }

  return { title, description, canonical, image, jsonLd, found, robots: found ? 'index, follow' : 'noindex, follow' }
}
