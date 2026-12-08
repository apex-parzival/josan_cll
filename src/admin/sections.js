// What staff can edit, grouped the way the website is laid out.
// `file` is a content file in the repo; `path` picks the part of that file this section edits.
const SITE = 'src/content/site.json'

export const SECTIONS = [
  {
    group: 'Whole website',
    items: [
      { id: 'business', label: 'Business & contact details', file: SITE, path: ['business'],
        help: 'Logo, phone numbers, email, address, hours, languages and social media links. These are used on every page (header, footer, contact section, service pages).' },
      { id: 'navbar', label: 'Top menu: services list', file: SITE, path: ['navbar'],
        help: 'The services shown in the "Services" dropdown of the top menu.' },
      { id: 'contact', label: 'Contact section', file: SITE, path: ['contact'],
        help: 'The "Get In Touch" section and quote form shown at the bottom of most pages.' },
      { id: 'footer', label: 'Footer', file: SITE, path: ['footer'],
        help: 'Text and service links at the very bottom of every page.' },
      { id: 'seo', label: 'Google titles & descriptions', file: SITE, path: ['seo'],
        help: 'The title and short description Google shows for the main pages. Keep titles under about 60 characters and descriptions under about 155.' }
    ]
  },
  {
    group: 'Home page',
    items: [
      { id: 'hero', label: 'Top banner (hero)', file: SITE, path: ['home', 'hero'],
        help: 'The big banner at the top of the home page: slideshow photos, headline, buttons and the number counters.' },
      { id: 'marquee', label: 'Scrolling services strip', file: SITE, path: ['home', 'marquee'],
        help: 'The green strip of services that scrolls across the screen.' },
      { id: 'about', label: 'Who we are', file: SITE, path: ['home', 'about'] },
      { id: 'vision', label: 'Building your vision', file: SITE, path: ['home', 'vision'] },
      { id: 'services', label: 'Services cards', file: SITE, path: ['home', 'services'],
        help: 'The service cards on the home page. "Initially shown" is how many cards appear before "Show All Services" is clicked.' },
      { id: 'whyUs', label: 'Why choose us', file: SITE, path: ['home', 'whyUs'] },
      { id: 'homeGallery', label: 'Our work (photo preview)', file: SITE, path: ['home', 'gallery'],
        help: 'The five photos in the "Projects That Speak For Themselves" block. Size can be "large" or "small".' },
      { id: 'testimonials', label: 'Client reviews section', file: SITE, path: ['home', 'testimonials'],
        help: 'The video carousel on the home page. The written reviews shown here are edited under Reviews → Written reviews.' },
      { id: 'ctaBanner', label: 'Call-to-action banner', file: SITE, path: ['home', 'ctaBanner'] }
    ]
  },
  {
    group: 'Service pages',
    items: [
      { id: 'serviceContent', label: 'Service page text & main photo', file: 'src/services_content_all.json', path: [], map: true,
        help: 'The main photo and the text of each service page (/services/...). Short lines without a full stop are shown as headings.' },
      { id: 'serviceSeo', label: 'Service headings & Google text', file: 'src/content/service-seo.json', path: [], map: true,
        help: 'For each service: the short name, the big page heading (H1), and the title and description Google shows.' },
      { id: 'servicePage', label: 'Sidebar & intro videos', file: SITE, path: ['servicePage'],
        help: 'The quote box and "Why work with us" list on every service page, and the full-screen intro video that plays when each service page opens. In the quote text, {service} is replaced by the service name.' },
      { id: 'facts', label: 'Calgary permit facts', file: 'src/content/calgary-facts.json', path: [],
        help: 'Permit facts shown on deck, fence, retaining wall and basement pages, plus the related-services links. Only change these after checking the City of Calgary pages linked as sources.' }
    ]
  },
  {
    group: 'Gallery',
    items: [
      { id: 'galleryPhotos', label: 'Gallery photos', file: 'src/service_galleries_map.json', path: [], map: true, mediaLists: true,
        help: 'Project photos for each service. They appear on the Gallery page and at the bottom of each service page. Upload new photos or remove old ones.' },
      { id: 'galleryPage', label: 'Gallery page heading & categories', file: SITE, path: ['galleryPage'],
        help: 'The heading of the Gallery page and the category cards (name and background photo). A category\'s "id" must match a list under Gallery photos.' }
    ]
  },
  {
    group: 'Reviews',
    items: [
      { id: 'reviews', label: 'Written reviews', file: 'src/content/reviews.json', path: [],
        help: 'Customer reviews shown on the Reviews page and the home page. Only publish genuine reviews.' },
      { id: 'videos', label: 'Project videos', file: 'src/content/project-videos.json', path: [],
        help: 'Videos on the Reviews page. "Duration" uses the format PT1M9S (1 minute 9 seconds) and helps Google show the video.' },
      { id: 'reviewsPage', label: 'Reviews page heading', file: SITE, path: ['reviewsPage'] }
    ]
  },
  {
    group: 'Guides (blog)',
    items: [
      { id: 'posts', label: 'Guides', file: 'src/content/blog-posts.json', path: [],
        help: 'Each guide is published at /blog/<slug>. Changing a slug changes the page address. "Related" lists the service pages the guide links to.' },
      { id: 'blogPage', label: 'Guides page heading', file: SITE, path: ['blogPage'] }
    ]
  },
  {
    group: 'Chatbot',
    items: [
      { id: 'chatbot', label: 'Chatbot answers & menus', file: 'src/content/chatbot.json', path: [],
        help: 'Questions and answers the website chatbot uses. Keep the step and flow ids unchanged unless you know how they connect.' }
    ]
  }
]

export const ALL_SECTIONS = SECTIONS.flatMap(g => g.items.map(item => ({ ...item, group: g.group })))
