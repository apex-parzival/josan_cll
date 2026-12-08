// Calgary permit facts shown on service pages (and exported to /llm/pages/*.md).
// Data lives in src/content/calgary-facts.json (editable from /admin).
// Every fact is taken from the City of Calgary pages linked in `sources`, checked on
// `checked`. The City states its web guidance "has no legal status", so each block ends
// by telling readers to confirm with the City. Re-check at least once a year.
import data from '../content/calgary-facts.json'

export const FACTS_CHECKED = data.checked
export const FACTS_DISCLAIMER = data.disclaimer
export const CALGARY_FACTS = data.facts
export const RELATED_SERVICES = data.related
