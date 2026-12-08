// Project & client videos shown on /reviews. Data lives in src/content/project-videos.json
// (editable from /admin). uploadDate = the date the files were first published on this site.
// Used by ReviewsPage (visible cards) and seoConfig (VideoObject structured data).
import data from '../content/project-videos.json'

export const VIDEOS_UPLOAD_DATE = data.uploadDate
export const PROJECT_VIDEOS = data.videos
