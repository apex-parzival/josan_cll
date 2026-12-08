// Editable site content (text + media), managed from the staff admin at /admin.
import site from './site.json'

export { site }
export const business = site.business

// "5873944029" -> "tel:5873944029"
export const telHref = number => `tel:${String(number).replace(/[^\d+]/g, '')}`

// Media can be a site path (/assets/...) or a full URL (uploaded files live on Vercel Blob).
export const absoluteUrl = (siteUrl, src) => (/^https?:\/\//i.test(src) ? src : `${siteUrl}${src}`)
