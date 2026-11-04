// Calgary homeowner guides published at /blog/<slug>.
// Every regulatory fact links to its City of Calgary (or other official) source and the
// date it was checked. Re-check sources at least yearly and update `updated`.
// Shared by BlogIndex/BlogPost (HTML), seoConfig (meta + BlogPosting schema),
// scripts/prerender.mjs (routes/sitemap) and scripts/markdown-export.mjs (/llm/pages/*.md).

const DECK_SRC = { label: 'City of Calgary – Decks: permits and requirements', url: 'https://www.calgary.ca/development/home-building/decks.html' }
const FENCE_SRC = { label: 'City of Calgary – Fences & retaining walls', url: 'https://www.calgary.ca/development/home-building/fences.html' }
const LOCATE_SRC = { label: 'Utility Safety Partners – Click Before You Dig (homeowners)', url: 'https://utilitysafety.ca/wheres-the-line/click-before-you-dig/homeowner-overview' }
const SUITE_SRC = { label: 'City of Calgary – Secondary suites', url: 'https://www.calgary.ca/development/home-building/secondary-suites.html' }
const SUITE_LEGAL_SRC = { label: 'City of Calgary – Legalize an existing secondary suite', url: 'https://www.calgary.ca/pda/pd/home-building-and-renovations/legalize-an-existing-suite.html' }
const WATER_SRC = { label: 'City of Calgary – Lawn and landscape watering schedule', url: 'https://www.calgary.ca/water/drought/lawn-watering-schedule.html' }
const HEAT_SRC = { label: 'D. Li, North Dakota State University – “Managing field surface temperature” (SportsTurf, April 2008)', url: 'https://sturf.lib.msu.edu/article/2008apr14.pdf' }
const GARAGE_SRC = { label: 'City of Calgary – Garage, shed, gazebo and similar structures', url: 'https://www.calgary.ca/pda/pd/home-building-and-renovations/garages-and-sheds.html' }
const RESTRICT_SRC = { label: 'City of Calgary – Understanding outdoor water restrictions', url: 'https://www.calgary.ca/water/drought/outdoor-water-restrictions.html' }
const RESTRICT_NEWS_SRC = { label: 'City of Calgary newsroom – Water restrictions take effect Nov. 4', url: 'https://newsroom.calgary.ca/water-restrictions-take-effect-nov-4-as-bearspaw-south-feeder-main-enters-final-steps-of-construction/' }
const TREE_SRC = { label: 'City of Calgary – Tree protection bylaws', url: 'https://www.calgary.ca/bylaws/tree-protection.html' }
const BASEMENT_SRC = { label: 'City of Calgary – Basement development', url: 'https://www.calgary.ca/development/home-building/basements.html' }
const DRAINAGE_SRC = { label: 'City of Calgary – Drainage bylaw: information for homeowners', url: 'https://www.calgary.ca/uep/water/water-and-wastewater-systems/storm-drainage-system/drainage-bylaw/information-for-homeowners.html' }
const LOT_DRAINAGE_SRC = { label: 'City of Calgary – Guidelines for homeowners: resolving a lot drainage issue', url: 'https://www.calgary.ca/UEP/Water/Documents/Water-Documents/Guidelines-for-homeowners-Resolving-a-lot-drainage-issue.pdf' }
const LOT_GRADING_SRC = { label: 'City of Calgary – Lot grading bylaw', url: 'https://www.calgary.ca/water/stormwater/lot-grading-bylaw.html' }
const YARDSMART_SRC = { label: 'City of Calgary – Be YardSmart', url: 'https://www.calgary.ca/water/programs/yardsmart.html' }

// Temporary City-wide restriction notice shown at the top of watering-related guides.
// Remove (and set `updated`) once the City lifts Stage 4.
const STAGE4_NOTICE = {
  heading: 'Update, November 4, 2026: Stage 4 water restrictions',
  paragraphs: ['The City of Calgary has put city-wide Stage 4 outdoor water restrictions in place starting November 4, 2026, for approximately four weeks while the Bearspaw South feeder main is connected. During Stage 4, no outdoor watering is allowed — including new sod, seed and young trees — and the watering schedule below is on hold. Check the City’s outdoor water restrictions page for the current stage before you water.']
}

export const POSTS = [
  {
    slug: 'wood-fence-calgary-height-rules-permits',
    title: 'Wood Fence Rules in Calgary: Heights, Permits & Planning',
    h1: 'Building a Wood Fence in Calgary: Height Rules, Permits and Planning Tips',
    description: 'Calgary fence height limits, when a fence or gate needs a permit, utility locates before digging, and how to choose cedar or pressure-treated wood.',
    published: '2026-10-15',
    updated: '2026-10-15',
    image: '/assets/fencing-services.webp',
    imageAlt: 'New wood privacy fence built in a Calgary backyard',
    related: ['fencing-services', 'gate-building', 'retaining-walls'],
    intro: 'A good wood fence gives you privacy, keeps kids and pets in, and adds value to your home. Before the first post goes in, it pays to know Calgary’s height rules, when a permit is needed and what to check underground. Here is a plain-language summary for Calgary homeowners.',
    sections: [
      {
        heading: 'How tall can a fence be in Calgary?',
        paragraphs: ['According to the City of Calgary, a permit is typically required when a fence goes above these heights:'],
        bullets: [
          'Front yard: higher than 1.2 m (4 ft).',
          'Rear yard: higher than 2 m (6 ft 6 in).',
          'Inside a corner visibility triangle (the area near a street corner that drivers need to see across): higher than 0.75 m (2 ft 6 in).'
        ],
        after: 'Most backyard privacy fences are built at or just under the rear-yard limit, so you get full privacy without needing a permit. If you want something taller, plan for the permit before you order materials.'
      },
      {
        heading: 'Do gates need a permit?',
        paragraphs: ['The City lists a gate higher than 2.5 m (8 ft 2 in) as another case where a permit is typically required. Standard walk-through and driveway gates built to match a backyard fence are usually well below that height.']
      },
      {
        heading: 'Fences near retaining walls',
        paragraphs: ['If your yard slopes and the fence sits on or next to a retaining wall, the wall has its own rules. The City says a permit is typically required when a wall retains 1.2 m (4 ft) or more of soil, and walls or garden boxes within 1 m of each other are counted together. Plan the fence and the wall as one project so both are built correctly.']
      },
      {
        heading: 'Call before you dig the post holes',
        paragraphs: ['Fence posts go deep enough to hit buried gas, power and telecom lines. In Alberta, locate requests go through Utility Safety Partners’ Click Before You Dig service, online or at 1-800-242-3447. Submit the request at least three full working days before digging; Utility Safety Partners notes responses can take 5 to 10 business days in busy periods, so book early in spring.']
      },
      {
        heading: 'Know where your property line is',
        paragraphs: ['Building a fence on the wrong side of the line is one of the most common neighbour disputes. In Alberta, many homes have a Real Property Report (RPR) from when they were bought, which shows the property boundaries and existing structures. Check yours before you plan the fence layout, and talk to your neighbour early if the fence is on a shared line.']
      },
      {
        heading: 'Cedar or pressure-treated wood?',
        paragraphs: ['Both are common in Calgary:'],
        bullets: [
          'Cedar: naturally rot-resistant, light and attractive. It costs more but ages well, especially if it is stained or sealed every few years.',
          'Pressure-treated lumber: chemically treated against rot and insects and usually the lower-cost choice. It works well for posts and for fences that will be painted or stained.'
        ],
        after: 'Many fences combine the two: pressure-treated posts in the ground with cedar boards and trim above. Whatever you choose, Calgary’s freeze-thaw cycles and dry chinook winds are hard on wood, so a regular stain or sealer extends the life of the fence.'
      },
      {
        heading: 'How Josan Construction & Landscaping can help',
        paragraphs: ['We build wood and privacy fences, gates and retaining walls across Calgary, Airdrie, Chestermere, Cochrane and Okotoks. Estimates are free, and our team speaks English, Hindi, Punjabi and Urdu.']
      }
    ],
    sources: [FENCE_SRC, LOCATE_SRC],
    checked: '2026-10-15'
  },
  {
    slug: 'deck-permit-calgary',
    title: 'Do You Need a Permit to Build a Deck in Calgary?',
    h1: 'Do You Need a Permit to Build a Deck in Calgary?',
    description: 'When a Calgary deck needs a building permit or development permit, how pergolas and stairs change the rules, and how to plan a deck project.',
    published: '2026-10-15',
    updated: '2026-10-15',
    image: '/assets/deck-building-services.webp',
    imageAlt: 'Custom backyard deck built in Calgary',
    related: ['deck-building-services', 'decking', 'railing', 'pergola-services'],
    intro: 'Whether your deck needs a permit in Calgary mostly comes down to two things: how high it is and whether it has a roof or pergola. Here is what the City of Calgary says, in plain language.',
    sections: [
      {
        heading: 'When you need a building permit',
        paragraphs: ['The City of Calgary requires a building permit when:'],
        bullets: [
          'The deck is covered — that includes a deck with a pergola or a roof.',
          'The deck is uncovered but its surface is higher than 0.6 m (2 ft) above grade at any point.',
          'You rebuild, extend or add stairs to an existing uncovered deck that is higher than 0.6 m above grade.'
        ],
        after: 'An uncovered deck that is 0.6 m (2 ft) or lower above grade at every point does not need a building permit. On sloped yards, measure at the lowest point of the ground — a deck that is low at the house can still be well above 0.6 m at the far end.'
      },
      {
        heading: 'When you may also need a development permit',
        paragraphs: ['Separately from the building permit, the City lists cases where a development permit may be required, for example when the deck is:'],
        bullets: [
          'Located at the front of the home.',
          'Closer than 1.2 m to a side property line.',
          'Closer than 6 m to the rear property line.',
          'On a property within, or within 6 m of, a floodway.'
        ]
      },
      {
        heading: 'Pergolas, roofs and future plans',
        paragraphs: ['Because a pergola or roof makes the deck “covered”, adding one later can turn a no-permit deck into one that needs a permit. If you think you might want shade later, design the deck and its footings for it from the start.']
      },
      {
        heading: 'Composite or wood decking?',
        paragraphs: ['Pressure-treated wood is the budget-friendly option and is easy to repair. Cedar looks and smells great but needs regular staining. Composite boards cost more up front but need far less maintenance — no staining or sanding — which many Calgary homeowners prefer given our freeze-thaw winters and strong summer sun. The frame underneath is usually pressure-treated lumber either way.']
      },
      {
        heading: 'Before you start',
        bullets: [
          'Check your Real Property Report so you know where the property lines are.',
          'Request utility locates through Utility Safety Partners (Click Before You Dig) at least three working days before digging footings.',
          'If a permit is needed, allow time for the application and inspections before your planned build date.'
        ]
      },
      {
        heading: 'How Josan Construction & Landscaping can help',
        paragraphs: ['We design and build composite and wood decks, railings, stairs and pergolas across Calgary and nearby communities. Estimates are free, and we speak English, Hindi, Punjabi and Urdu.']
      }
    ],
    sources: [DECK_SRC, LOCATE_SRC],
    checked: '2026-10-15'
  },
  {
    slug: 'legal-basement-suite-calgary-amnesty',
    title: 'Legal Basement Suites in Calgary: Rules & Dec. 31 Deadline',
    h1: 'Legal Basement Suites in Calgary: Requirements and the Dec. 31, 2026 Amnesty Deadline',
    description: 'What makes a Calgary basement suite legal: permits, egress windows, fire separation, smoke and CO alarms, inspections — and the amnesty ending Dec. 31, 2026.',
    published: '2026-10-15',
    updated: '2026-10-15',
    image: '/assets/basement-renovations.webp',
    imageAlt: 'Finished basement suite in a Calgary home',
    related: ['basement-renovations', 'new-basement-construction', 'basement-renovation-home', 'framing-service'],
    intro: 'A legal basement suite can earn rental income, house family members and add value to your home. If you already have a suite — or are planning one — the City of Calgary’s Secondary Suite Amnesty Program ends on December 31, 2026. Here is what a legal suite needs and why timing matters.',
    sections: [
      {
        heading: 'When is a basement a “secondary suite”?',
        paragraphs: ['If your basement (or in-law suite) has both a bathroom and cooking facilities, the City treats it as a secondary suite, and it needs a building permit. Each suite must also have its own entrance — a shared stairwell is acceptable as long as each unit has a private entrance.']
      },
      {
        heading: 'Permits you may need',
        bullets: [
          'Building permit — required for a suite with a bathroom and cooking facilities.',
          'Development permit — may be required if suites are discretionary in your land use district or the design does not meet the Land Use Bylaw.',
          'Electrical and plumbing permits — each is a separate permit.'
        ]
      },
      {
        heading: 'Key life-safety requirements',
        paragraphs: ['For existing suites, the City lists minimum life-safety requirements, including:'],
        bullets: [
          'Egress windows: each bedroom needs at least one window that opens fully, with an opening of at least 0.35 m² and no side smaller than 380 mm.',
          'Fire separation: drywall at least 12.7 mm thick on the ceiling and on both sides of the wall studs between the suite and the main home, with joints taped and filled.',
          'Smoke alarms: in each bedroom and common space, interconnected so an alarm sounds in both the suite and the main home.',
          'Carbon monoxide alarms: located centrally, within 5 m of bedrooms, and interconnected.'
        ],
        after: 'Suites built before March 12, 2018 may qualify for reduced requirements, but they must still meet these minimum life-safety standards. New suites are built to the full building code.'
      },
      {
        heading: 'Inspections',
        paragraphs: ['Two inspections are required: a framing (rough-in) inspection before insulation and drywall cover the work, and a final inspection when the suite is ready to live in. For existing suites, the City offers a reduced-requirements application (owner declaration, suite information sheet and photos) or a full-plans application.']
      },
      {
        heading: 'The amnesty deadline: December 31, 2026',
        paragraphs: ['Under the Secondary Suite Amnesty Program, homeowners who apply before December 31, 2026 can avoid development permit charges and registration fees. Registered suites appear on the City’s online Secondary Suite Registry and receive a numbered sticker for the entrance; registration is free until the amnesty ends and stays with the address if the home is sold.', 'Note that the City’s separate Suite Incentive Programs closed to applications on September 28, 2026.']
      },
      {
        heading: 'How Josan Construction & Landscaping can help',
        paragraphs: ['We develop basements and legal suites in Calgary from bare concrete to finished space — framing, drywall and fire separation, egress windows, bathrooms, kitchens and painting. Free estimates; we speak English, Hindi, Punjabi and Urdu.']
      }
    ],
    sources: [SUITE_SRC, SUITE_LEGAL_SRC],
    checked: '2026-10-15'
  },
  {
    slug: 'new-sod-calgary-watering-rules',
    title: 'New Sod in Calgary: Watering Rules & First-Month Care',
    h1: 'Laying New Sod in Calgary: Watering Rules and First-Month Care',
    description: 'Calgary’s lawn watering schedule, the 21-day watering allowance for new sod, and practical tips to help a new lawn root well.',
    published: '2026-10-15',
    updated: '2026-11-04',
    image: '/assets/sod.webp',
    imageAlt: 'Fresh sod being installed in a Calgary yard',
    related: ['sod', 'lot-gardening', 'bobcat-service', 'artificial-grass-installation-turf'],
    intro: 'New sod gives you a finished lawn in a day, but the first few weeks decide whether it roots well. Calgary now has a year-round watering schedule, with a special allowance for new sod. Here is how it works and how to look after a new lawn.',
    sections: [
      STAGE4_NOTICE,
      {
        heading: 'Calgary’s lawn watering schedule',
        paragraphs: ['The City of Calgary’s lawn and landscape watering schedule has been in effect since April 29, 2026. Watering days depend on the last digit of your street address:'],
        bullets: [
          'Even addresses (ending 0, 2, 4, 6, 8): Tuesday, Thursday and Saturday.',
          'Odd addresses (ending 1, 3, 5, 7, 9): Wednesday, Friday and Sunday.',
          'Allowed times on your days: midnight to 10 a.m. and 7 p.m. to 11:59 p.m.'
        ],
        after: 'Multi-unit buildings use the building’s street address, not the unit number.'
      },
      {
        heading: 'New sod can be watered any day for 21 days',
        paragraphs: ['The schedule allows watering of new plantings during their establishment period on any day. For sod, that period is 21 days. Seed gets 45 days, and new trees and shrubs get 5 years. After the 21 days, a new lawn moves onto the regular schedule like any other.']
      },
      {
        heading: 'First-month care tips',
        bullets: [
          'Water right after installation until the soil under the sod is moist, not just the grass on top.',
          'In the first one to two weeks, water often enough that the sod never dries out — lift a corner to check the soil underneath.',
          'Stay off the lawn as much as possible while the roots knit into the soil.',
          'Once the sod no longer lifts easily at the corners, start watering less often but more deeply to encourage deep roots — and plan to be on the regular schedule by day 21.',
          'Wait to mow until the roots have taken hold, and keep the mower set high for the first few cuts.'
        ]
      },
      {
        heading: 'Good sod starts with good grading',
        paragraphs: ['Most problems with new lawns come from what is underneath: low spots that hold water, compacted soil, or too little topsoil. Grading the yard so water drains away from the house and spreading a proper layer of topsoil before laying sod makes the lawn easier to water — which matters more now that watering days are limited.']
      },
      {
        heading: 'How Josan Construction & Landscaping can help',
        paragraphs: ['We grade yards, bring in topsoil with our Bobcat, and lay fresh sod for new builds and lawn replacements across Calgary, Airdrie and Chestermere. Free estimates; we speak English, Hindi, Punjabi and Urdu.']
      }
    ],
    sources: [RESTRICT_SRC, WATER_SRC],
    checked: '2026-11-04'
  },
  {
    slug: 'artificial-turf-vs-real-grass-calgary',
    title: 'Artificial Turf vs Real Grass in Calgary: Pros & Cons',
    h1: 'Artificial Turf vs Real Grass in Calgary: An Honest Comparison',
    description: 'Comparing artificial turf and natural grass for Calgary yards: watering limits, summer surface heat, maintenance, pets and cost over time.',
    published: '2026-10-15',
    updated: '2026-11-04',
    image: '/assets/artificial-grass-installation-turf.webp',
    imageAlt: 'Artificial turf being installed in a Calgary backyard',
    related: ['artificial-grass-installation-turf', 'sod', 'rock', 'flower-bed'],
    intro: 'More Calgary homeowners are asking whether to replace their lawn with artificial turf. Neither choice is right for every yard. Here is a balanced look at the trade-offs for Calgary’s climate.',
    sections: [
      STAGE4_NOTICE,
      {
        heading: 'Watering: the biggest difference',
        paragraphs: ['Calgary’s year-round watering schedule (in effect since April 29, 2026) limits lawn watering to three set days a week, based on your address, during set hours. Artificial turf needs no regular watering at all, which is a big reason people consider it. A healthy natural lawn on good topsoil can still thrive on the schedule, but thin, sun-baked or sloped areas often struggle.']
      },
      {
        heading: 'Summer heat',
        paragraphs: ['Synthetic turf gets hotter than grass in full sun. In a study at North Dakota State University, maximum surface temperatures on synthetic turf plots reached roughly 50–58 °C in summer, compared with roughly 39–50 °C on natural grass plots. On hot days, that matters for bare feet, kids and pets. Shade, a quick rinse with a hose and choosing lighter-coloured or cooling turf products can help.']
      },
      {
        heading: 'Maintenance',
        bullets: [
          'Natural grass: mowing, fertilizing, aerating, weeding and watering — but it repairs itself and cools the yard.',
          'Artificial turf: no mowing or watering; occasional brushing to keep the blades upright, removing leaves and debris, and rinsing pet areas.'
        ]
      },
      {
        heading: 'Kids and pets',
        paragraphs: ['Turf stays green and mud-free through spring melt, which many dog owners love. Pet areas need a good base that drains well and occasional rinsing to keep odours down. Natural grass is softer and cooler in summer heat but can wear into bare, muddy patches where dogs run.']
      },
      {
        heading: 'Cost over time',
        paragraphs: ['Artificial turf costs more to install than sod, because the old lawn is removed and a compacted gravel base is built before the turf goes down. Over the following years, you save on water, fertilizer and mowing. Sod is cheaper up front but has ongoing care costs. The right choice depends on how you use the yard and how long you plan to stay.']
      },
      {
        heading: 'A common middle ground',
        paragraphs: ['Many Calgary yards mix both: turf in high-traffic or hard-to-water areas (dog runs, narrow side yards, steep spots) and natural grass, flower beds or rock landscaping elsewhere.']
      },
      {
        heading: 'How Josan Construction & Landscaping can help',
        paragraphs: ['We install both artificial turf and natural sod, along with rock landscaping and flower beds, so we can recommend what suits each part of your yard. Free estimates; we speak English, Hindi, Punjabi and Urdu.']
      }
    ],
    sources: [RESTRICT_SRC, WATER_SRC, HEAT_SRC],
    checked: '2026-11-04'
  },
  {
    slug: 'retaining-wall-permit-calgary',
    title: 'Retaining Wall Permits in Calgary: When You Need One',
    h1: 'Retaining Wall Permits in Calgary: When You Need One',
    description: 'When a Calgary retaining wall needs a building permit, the 1.2 m rule, nearby fences and gates, and how to plan a wall that lasts through freeze-thaw.',
    published: '2026-10-17',
    updated: '2026-10-17',
    image: '/assets/retaining-walls.webp',
    imageAlt: 'New retaining wall built into a sloped Calgary yard',
    related: ['retaining-walls', 'fencing-services', 'bobcat-service', 'patios'],
    intro: 'Sloped yards are common across Calgary, and a retaining wall is often the only way to hold back soil, level a patio area or stop erosion near a foundation. Before you build one, it helps to know when the City requires a permit and what makes a wall last through Calgary winters.',
    sections: [
      {
        heading: 'When does a retaining wall need a permit?',
        paragraphs: ['According to the City of Calgary, a building permit is typically required when:'],
        bullets: [
          'A wall retains 1.2 m (4 ft) or more of soil.',
          'Walls or garden boxes within 1 m (3 ft 3 in) of each other are combined — if their total height is 1.2 m or more, a permit is typically required even if no single wall reaches that height on its own.'
        ],
        after: 'Most low terraced walls in a flower bed or along a driveway stay under this limit. Taller walls, or a series of stepped walls close together, are the ones that need a permit — and the City notes walls at or above 1.2 m may also need a development permit, so confirm for your property before you build.'
      },
      {
        heading: 'Walls next to a fence or gate',
        paragraphs: ['A retaining wall often sits right below a backyard fence on a sloped lot. The fence has its own height rule on top of the wall: a permit is typically required for a fence higher than 2 m (6 ft 6 in) in the rear yard, measured the same way as any other fence. If the wall adds height to the yard before the fence even starts, plan the two together so the combined structure still meets both rules.']
      },
      {
        heading: 'Why drainage matters more than height',
        paragraphs: ['A wall that fails almost never fails because it was too tall — it fails because water built up behind it. Backfilling with free-draining gravel, adding weep holes or a drain pipe behind the wall, and sloping the soil surface away from the wall all reduce the pressure that Calgary’s freeze-thaw cycles put on a wall every winter and spring.']
      },
      {
        heading: 'Choosing a wall material',
        paragraphs: ['Common options for Calgary yards:'],
        bullets: [
          'Interlocking block: engineered for retaining use, widely available, and straightforward to build in curves and steps.',
          'Natural stone: a higher-end look that blends into garden beds, usually built dry-stacked or mortared.',
          'Timber: lower cost for short walls, but has a shorter lifespan in our climate than block or stone.'
        ]
      },
      {
        heading: 'Before you build',
        bullets: [
          'Request utility locates through Utility Safety Partners (Click Before You Dig) before excavating for footings or a drain line.',
          'Check your Real Property Report so the wall stays on your side of the property line.',
          'Plan the whole slope, not just the wall — grading above and below it affects how well it drains.'
        ]
      },
      {
        heading: 'How Josan Construction & Landscaping can help',
        paragraphs: ['We design and build retaining walls across Calgary, Airdrie, Chestermere, Cochrane and Okotoks, with proper drainage behind every wall. Estimates are free, and our team speaks English, Hindi, Punjabi and Urdu.']
      }
    ],
    sources: [FENCE_SRC, LOCATE_SRC],
    checked: '2026-10-17'
  },
  {
    slug: 'deck-railing-height-rules-calgary',
    title: 'Deck Railing Height Rules in Calgary',
    h1: 'Deck and Balcony Railing Height Rules in Calgary',
    description: 'Calgary’s deck and balcony guard height rules — the 0.9 m and 1.07 m thresholds, maximum baluster spacing, and how they connect to the deck permit rules.',
    published: '2026-10-17',
    updated: '2026-10-17',
    image: '/assets/railing.webp',
    imageAlt: 'New deck railing installed on a Calgary deck',
    related: ['railing', 'deck-building-services', 'decking', 'gate-building'],
    intro: 'A deck railing is a safety feature first and a design choice second. Calgary ties its railing height rules to the 2019 National Building Code – Alberta Edition, and they apply whenever your deck is high enough to need one. Here is what the City’s guidance says.',
    sections: [
      {
        heading: 'Guard height: 0.9 m or 1.07 m',
        paragraphs: ['The City of Calgary gives two railing heights, based on how high the deck surface is above the ground next to it:'],
        bullets: [
          'Below 1.8 m (5 ft 11 in) above grade: a railing at least 0.9 m (3 ft) high is required.',
          'At or above 1.8 m (5 ft 11 in) above grade: a railing at least 1.07 m (3 ft 6 in) high is required.'
        ],
        after: 'This applies to any deck that is high enough to need a railing in the first place — which, under our deck permit guide, is generally any deck surface built above 0.6 m (2 ft) over grade.'
      },
      {
        heading: 'Baluster and opening spacing',
        paragraphs: ['Between the rails, the City’s guidance gives a maximum opening of 100 mm (about 4 in) — small enough that a young child cannot pass through. This applies to horizontal and vertical balusters, glass panel gaps and cable railing spacing alike.']
      },
      {
        heading: 'Stairs and handrails',
        paragraphs: ['The City’s page does not list separate numbers for stair handrails, but it does require an inspection of the deck structure, railing and stairs together once they are built. Railing height and opening spacing are covered under the National Building Code – Alberta Edition 2019, Division B, sections 9.8.8.3 and 9.8.8.5 — your contractor or the City’s inspector can confirm the exact stair details for your project.']
      },
      {
        heading: 'Choosing a railing material',
        paragraphs: ['All of the following can be built to the same height and spacing rules:'],
        bullets: [
          'Wood: matches a wood deck and is the most affordable to build and repair.',
          'Aluminum or metal: low maintenance and holds a clean, modern line.',
          'Glass panel: keeps sightlines open, popular on view lots, but needs regular cleaning.',
          'Cable: a minimal look, though cable spacing and tension need careful installation to stay code-compliant.'
        ]
      },
      {
        heading: 'How Josan Construction & Landscaping can help',
        paragraphs: ['We install deck, stair, glass and aluminum railings across Calgary, built to the City’s height and spacing rules. Estimates are free, and we speak English, Hindi, Punjabi and Urdu.']
      }
    ],
    sources: [DECK_SRC],
    checked: '2026-10-17'
  },
  {
    slug: 'garage-shed-gazebo-permit-calgary',
    title: 'Garage, Shed & Gazebo Permits in Calgary: The 10 m² Rule',
    h1: 'Do You Need a Permit for a Garage, Shed or Gazebo in Calgary?',
    description: 'Calgary’s 10 m² rule for detached garages, sheds and gazebos, the extra triggers for a development permit, and the height and setback limits that apply.',
    published: '2026-10-17',
    updated: '2026-10-17',
    image: '/assets/gazebo.webp',
    imageAlt: 'Custom gazebo built in a Calgary backyard',
    related: ['gazebo', 'garage', 'framing-service', 'pergola-services'],
    intro: 'Garages, sheds, gazebos, greenhouses and workshops all fall under the same City of Calgary rule for detached accessory buildings. The size of the structure decides almost everything — whether you need a permit at all, and whether you need more than one.',
    sections: [
      {
        heading: 'The 10 m² rule',
        paragraphs: ['The City of Calgary requires a building permit for a detached accessory building — a garage, shed, pergola, gazebo, greenhouse, arbour, workshop, playhouse or carport that is not attached to the house — once it is over 10 m² (107 sq ft). Attaching the structure to the house turns it into an addition, which has its own rules.', 'A building under 10 m² typically does not need a building permit, but it still has to follow the Land Use Bylaw for where it sits on the lot and how it is designed.']
      },
      {
        heading: 'When a development permit is also needed',
        paragraphs: ['On top of the building permit, the City lists cases where a garage also needs a development permit:'],
        bullets: [
          'Higher than 4.6 m (15 ft 1 in).',
          'Wall height from the parking surface to the roof truss above 3 m (9 ft 10 in).',
          'Larger than 75 m² (807 sq ft).',
          'Larger than the existing house.',
          'Any rooftop deck or balcony — always requires a development permit.'
        ]
      },
      {
        heading: 'Size and height limits that apply either way',
        bullets: [
          'Maximum building height: 4.6 m to the highest point.',
          'Maximum eaveline height: 3.0 m.',
          'Finished floor no higher than 0.6 m above grade, except for a garage.',
          'One storey, plus an attic with no windows and a maximum height of 1.5 m.'
        ]
      },
      {
        heading: 'Setbacks from the property line',
        bullets: [
          '0.6 m from the rear and side property lines shared with other properties, with conditions.',
          '1.2 m from a side street.',
          '1.0 m from the house for buildings over 10 m².'
        ]
      },
      {
        heading: 'Electrical and plumbing are separate permits',
        paragraphs: ['Wiring a garage or heating a workshop needs its own electrical permit, and any new plumbing needs its own plumbing permit — regardless of the building’s size or whether it needed a building permit.']
      },
      {
        heading: 'How Josan Construction & Landscaping can help',
        paragraphs: ['We build garages, gazebos and other detached structures across Calgary, sized and sited to fit your lot and the City’s rules. Estimates are free, and we speak English, Hindi, Punjabi and Urdu.']
      }
    ],
    sources: [GARAGE_SRC],
    checked: '2026-10-17'
  },
  {
    slug: 'utility-locates-before-you-dig-calgary',
    title: 'Utility Locates in Calgary: What to Know Before You Dig',
    h1: 'Utility Locates in Calgary: What to Know Before You Dig',
    description: 'Why Calgary homeowners request a utility locate before Bobcat grading, a retaining wall or new sod — how to request one, and how long it takes.',
    published: '2026-10-17',
    updated: '2026-10-17',
    image: '/assets/bobcat-service.webp',
    imageAlt: 'Bobcat grading a Calgary yard before new landscaping',
    related: ['bobcat-service', 'sod', 'retaining-walls', 'lot-gardening'],
    intro: 'It is not just fence posts and deck footings that can hit a buried line. Grading a yard, cutting in a retaining wall, or stripping sod for a new lawn can all disturb gas, power or telecom lines that sit closer to the surface than most homeowners expect. Here is how utility locates work in Calgary.',
    sections: [
      {
        heading: 'Why locates matter for landscaping, not just construction',
        paragraphs: ['Buried gas, power and telecom lines run to the house, the garage and sometimes a detached shed or hot tub, often cutting straight across the yard. A Bobcat regrading a lawn, a trencher digging a drain line behind a retaining wall, or a crew stripping old sod can all hit a line at a shallower depth than people assume — which is why a locate is worth requesting even for projects that are not permit work.']
      },
      {
        heading: 'How to request a locate',
        paragraphs: ['In Alberta, locate requests go through Utility Safety Partners’ Click Before You Dig service, online or by calling 1-800-242-3447. The request reaches the companies that own buried gas, power and telecom lines in the area. Lines you or a past owner installed yourself, such as irrigation piping or low-voltage landscape lighting, are usually not part of that and need to be located separately.']
      },
      {
        heading: 'How long it takes',
        paragraphs: ['Submit the request at least three full working days before digging. Utility Safety Partners notes that responses can take 5 to 10 business days during busy periods, so book early in spring when every contractor in the city is requesting locates at once.']
      },
      {
        heading: 'What gets marked',
        bullets: [
          'Public utilities are marked with coloured paint or flags showing the approximate location of each line — the marks do not tell you how deep it is.',
          'Markings are approximate, not exact — hand-dig within the marked tolerance zone rather than running equipment straight through it.',
          'Private lines (irrigation, a landscape lighting transformer, a buried propane tank) are the homeowner’s responsibility to locate separately.'
        ]
      },
      {
        heading: 'Planning your project around the locate',
        bullets: [
          'Order materials and book equipment after the locate is confirmed, not before, in case the markings change your layout.',
          'Grade so water slopes away from the foundation, not toward it, once the lines are marked and clear.',
          'Keep the locate ticket on file — it is useful if a dispute ever comes up about what was marked and when.'
        ]
      },
      {
        heading: 'How Josan Construction & Landscaping can help',
        paragraphs: ['We do Bobcat work, yard grading, sod and retaining walls across Calgary, Airdrie and Chestermere. Estimates are free, and we speak English, Hindi, Punjabi and Urdu.']
      }
    ],
    sources: [LOCATE_SRC],
    checked: '2026-10-17'
  },
  {
    slug: 'patio-paver-installation-calgary-guide',
    title: 'Patio & Paver Installation in Calgary: What to Plan For',
    h1: 'Patio and Paver Installation in Calgary: What to Plan For',
    description: 'Planning a Calgary patio or paver project: whether it needs a permit, why base prep matters for freeze-thaw, material choices and utility locates.',
    published: '2026-10-17',
    updated: '2026-10-17',
    image: '/assets/patios.webp',
    imageAlt: 'New paver patio installed in a Calgary backyard',
    related: ['patios', 'retaining-walls', 'pergola-services', 'rock'],
    intro: 'A patio is one of the lower-permit projects in a Calgary backyard, but “lower-permit” does not mean “no planning needed.” What is under the pavers decides whether the patio stays flat and level through years of Calgary freeze-thaw, or starts heaving within a couple of winters.',
    sections: [
      {
        heading: 'Does a patio need a permit?',
        paragraphs: ['The City of Calgary’s deck permit rules are tied to height: an uncovered deck that is 0.6 m (2 ft) or lower above grade at every point does not need a building permit. A patio laid at ground level has no raised surface, so it generally falls outside those rules.', 'What you build over the patio is a different matter. A covered deck always needs a building permit, and a detached pergola or gazebo over 10 m² (107 sq ft) needs one too — see our deck permit and garage, shed and gazebo permit guides. Always confirm with the City for your specific property and design before you build.']
      },
      {
        heading: 'Why base prep matters more than the pavers',
        paragraphs: ['Most patio problems — sunken corners, pavers that rock underfoot, a slope that pools water instead of shedding it — start below the surface, not at the pavers themselves. A properly compacted base that is built up in layers, rather than poured and tamped once, is what keeps a patio flat through Calgary’s freeze-thaw cycles and spring runoff.']
      },
      {
        heading: 'Choosing a material',
        bullets: [
          'Interlocking pavers: individual units that can be lifted and reset if the base ever needs adjusting, with the widest range of colours and patterns.',
          'Poured concrete: a single continuous surface, often the lower-cost option for a simple rectangular patio.',
          'Natural stone: a higher-end, irregular look that pairs well with retaining walls and garden beds.'
        ]
      },
      {
        heading: 'Drainage and grading',
        paragraphs: ['A patio should slope gently away from the house, not toward it, so runoff does not pool against the foundation. If the patio sits near a retaining wall or a sloped section of yard, plan the grading for the whole area together rather than treating the patio as an isolated pad.']
      },
      {
        heading: 'Call before you dig',
        paragraphs: ['Excavating for a base can reach buried gas, power and telecom lines, especially near the house. Request a locate through Utility Safety Partners’ Click Before You Dig service at least three working days before digging; responses can take 5 to 10 business days in busy periods, so book early.']
      },
      {
        heading: 'How Josan Construction & Landscaping can help',
        paragraphs: ['We design and build paver, stone and concrete patios across Calgary with a properly compacted base for our freeze-thaw winters. Estimates are free, and we speak English, Hindi, Punjabi and Urdu.']
      }
    ],
    sources: [DECK_SRC, GARAGE_SRC, LOCATE_SRC],
    checked: '2026-10-17'
  },
  {
    slug: 'stage-4-water-restrictions-calgary-yard-renovation',
    title: 'Calgary Stage 4 Water Restrictions: Your Yard & Reno',
    h1: 'Calgary’s Stage 4 Water Restrictions (November 2026): What They Mean for Your Yard and Renovation',
    description: 'Calgary’s Stage 4 outdoor water restrictions from Nov. 4, 2026: what’s banned for lawns, new sod, trees, outdoor washing and construction water.',
    published: '2026-11-04',
    updated: '2026-11-04',
    image: '/assets/testimonials/photos/photo_091.jpg',
    imageAlt: 'Freshly laid sod along a cedar fence in a Calgary backyard by Josan Construction & Landscaping',
    related: ['sod', 'lot-gardening', 'artificial-grass-installation-turf', 'patios'],
    intro: 'From November 4, 2026, the City of Calgary has put city-wide Stage 4 outdoor water restrictions in place for approximately four weeks while crews connect the replacement Bearspaw South feeder main. Here is what the restrictions cover for homeowners and for anyone with landscaping or renovation work under way.',
    sections: [
      {
        heading: 'What is not allowed during Stage 4',
        paragraphs: ['According to the City, no outdoor water use is permitted. That includes:'],
        bullets: [
          'Watering lawns, gardens, trees and shrubs — by sprinkler, automatic irrigation or hand-held hose.',
          'Watering new sod, seed and young trees or shrubs.',
          'Washing driveways, sidewalks, windows and other outdoor surfaces, and washing cars outdoors.',
          'Filling outdoor pools, hot tubs, fountains and decorative features.'
        ],
        after: 'Edible food crops can still be watered, but only with a hose fitted with a spring-loaded shut-off nozzle or with a hand-held container.'
      },
      {
        heading: 'What it means for construction and renovation',
        paragraphs: ['The restrictions also cover building work:'],
        bullets: [
          'City (potable) water cannot be used for construction or renovation.',
          'Concrete can’t be mixed on site with City water. Ready-mix concrete batched at a plant is allowed, but any water used after delivery has to come from a non-potable source.',
          'Water spray testing is not allowed while Stage 4 is in effect.'
        ],
        after: 'If you have a patio, footing or landscaping job booked in the next few weeks, ask your contractor how the restrictions affect the schedule.'
      },
      {
        heading: 'Indoor water use',
        paragraphs: ['The City is also asking Calgarians to conserve indoors: run dishwashers and washing machines only when full, flush only when needed and keep showers to about three minutes.']
      },
      {
        heading: 'Sod and trees planted this fall',
        paragraphs: ['Sod, seed and young trees planted this fall can’t be watered while Stage 4 is in effect, and the usual watering allowance for new plantings is on hold. When the City lowers the restriction stage, check which watering rules apply before you start watering again.']
      },
      {
        heading: 'How long will it last?',
        paragraphs: ['The City says the restrictions are expected to last approximately four weeks from November 4. It has not set a fixed end date, so check the City’s outdoor water restrictions page before watering or washing anything outdoors. Businesses and organizations can ask for an exemption under the Water Utility Bylaw; the City reviews each request and notes that approval is not guaranteed.']
      },
      {
        heading: 'How Josan Construction & Landscaping can help',
        paragraphs: ['Planning a spring project? We give free estimates on landscaping, sod, patios, decks and fences across Calgary, and we speak English, Hindi, Punjabi and Urdu.']
      }
    ],
    sources: [RESTRICT_SRC, RESTRICT_NEWS_SRC],
    checked: '2026-11-04'
  },
  {
    slug: 'boulevard-trees-calgary-tree-protection-bylaw',
    title: 'City Trees in Calgary: What Homeowners Can and Can’t Do',
    h1: 'Boulevard and Public Trees in Calgary: What Homeowners Can and Can’t Do',
    description: 'Calgary’s Tree Protection Bylaw explained: pruning or removing a City boulevard tree, building nearby, fines, and trees on your own lot.',
    published: '2026-11-04',
    updated: '2026-11-04',
    image: '/assets/testimonials/photos/photo_131.jpg',
    imageAlt: 'Row of young trees planted in a white rock bed beside a Calgary home by Josan Construction & Landscaping',
    related: ['trees', 'lot-gardening', 'flower-bed', 'rock'],
    intro: 'Many Calgary homes have a City-owned tree on the boulevard next to the property. Those trees are protected by the City’s Tree Protection Bylaw, and the rules are different from the ones for trees in your own yard. Here is a plain-language summary.',
    sections: [
      {
        heading: 'Which trees does the bylaw cover?',
        paragraphs: ['The Tree Protection Bylaw applies to trees growing on land owned or controlled by the City, such as boulevards, road right-of-ways and parks. It does not apply to trees on your private property.']
      },
      {
        heading: 'What you can’t do to a City tree',
        bullets: [
          'Prune, cut, move or remove it.',
          'Attach anything to it, including signs, nails or electrical cords.',
          'Spray it with anything other than water.',
          'Plant trees or shrubs on City land.'
        ]
      },
      {
        heading: 'Want a boulevard tree pruned or removed?',
        paragraphs: ['You need written approval from the City first. With approval, the work has to be done by a contractor on the City’s list of permitted tree contractors, or by one that meets the City’s minimum requirements — including an ISA Certified Arborist, $5 million each in auto and general liability insurance, a WCB clearance letter and a Certificate of Recognition. Start by contacting 311.']
      },
      {
        heading: 'Building near a public tree',
        paragraphs: ['If construction will come within six metres of a public tree in the road right-of-way, the City requires a Tree Protection Plan. Removing a public tree to make room for development is a last resort, and it isn’t authorized until the related development or building permit is approved. Keep this in mind when planning a new driveway, garage or major landscaping at the front of the lot.']
      },
      {
        heading: 'Fines',
        paragraphs: ['Fines under the bylaw range from $100 for attaching an object to a tree up to $1,000 for not complying with an enforcement order, and the Municipal Government Act allows fines of up to $10,000 for serious infractions. The City lists the current cost of installing a replacement tree as $565.']
      },
      {
        heading: 'Trees on your own property',
        paragraphs: ['Trees in your own yard aren’t covered by the Tree Protection Bylaw, but the City has separate bylaws on trees and shrubs that apply to both public and private property, so check them before major work. Before digging to plant a new tree, request a utility locate through Click Before You Dig.']
      },
      {
        heading: 'How Josan Construction & Landscaping can help',
        paragraphs: ['We plant trees and shrubs and build garden beds on private property across Calgary. Free estimates; we speak English, Hindi, Punjabi and Urdu.']
      }
    ],
    sources: [TREE_SRC, LOCATE_SRC],
    checked: '2026-11-04'
  },
  {
    slug: 'basement-development-permit-calgary',
    title: 'Basement Development Permits in Calgary: Fees & Steps',
    h1: 'Developing Your Basement in Calgary: Permits, Fees and Inspections',
    description: 'When a Calgary basement development needs a permit, current City fees, electrical and plumbing permits, smoke alarms, egress windows and inspections.',
    published: '2026-11-04',
    updated: '2026-11-04',
    image: '/assets/new-basement-construction.webp',
    imageAlt: 'Finished basement with a staircase, pot lights and a laundry area',
    related: ['new-basement-construction', 'basement-renovations', 'framing-service', 'basement-renovation-home'],
    intro: 'Finishing a basement is one of the most common ways Calgary homeowners add living space. If you are not adding a secondary suite, the process is simpler — but a first-time basement development still needs a building permit. Here is what the City of Calgary requires.',
    sections: [
      {
        heading: 'When you need a building permit',
        paragraphs: ['The City requires a building permit when:'],
        bullets: [
          'The basement is being developed for the first time.',
          'You make structural changes.',
          'You add new openings or move existing ones, such as windows or exterior doors.'
        ],
        after: 'Minor cosmetic work in an existing basement — finishes, painting and furniture — generally doesn’t need a permit.'
      },
      {
        heading: 'Permit fees and timing',
        bullets: [
          'New basement development: $321 plus a $12.84 Safety Codes Council fee ($333.84 total).',
          'Renovating an already-developed basement: $198 plus $7.92 ($205.92 total).',
          'Approval typically takes about 7 days, and a building permit expires 180 days after it is issued.'
        ],
        after: 'These are the fees the City listed on November 4, 2026; they can change.'
      },
      {
        heading: 'Electrical and plumbing permits',
        paragraphs: ['A separate electrical permit is required for all electrical installations and renovations, and a separate plumbing permit for new plumbing or for extending or altering existing plumbing. Homeowners who own and live in the home and do the work themselves may qualify for homeowner electrical or plumbing permits.']
      },
      {
        heading: 'A kitchen plus a bathroom means a suite',
        paragraphs: ['If the basement will have both a kitchen and a bathroom, the City requires you to apply for a secondary suite instead. A wet bar is allowed, as long as it has no way to cook — no oven, stove, cooktop or microwave. Our legal basement suite guide covers those rules.']
      },
      {
        heading: 'Safety requirements to plan for',
        bullets: [
          'Smoke alarms in all bedrooms and in hallways serving bedrooms, hard-wired and interconnected. If no hallway serves the bedrooms, they go in the common areas.',
          'New or enlarged bedroom windows must meet the egress requirements of the National Building Code – Alberta Edition.',
          'New openings cut into a concrete foundation wall may need a structural review — for example, an opening wider than 1.2 m.',
          'Carbon monoxide alarms where the building code requires them.'
        ]
      },
      {
        heading: 'Inspections',
        paragraphs: ['A framing (rough-in) inspection is required once structural changes, wall and ceiling framing, new windows and exterior doors, HVAC changes, and plumbing and electrical rough-in are complete. Inspections are booked through the City’s online inspection system.']
      },
      {
        heading: 'How Josan Construction & Landscaping can help',
        paragraphs: ['We develop basements in Calgary from bare concrete to finished space — framing, drywall, windows, bathrooms and painting. Free estimates; we speak English, Hindi, Punjabi and Urdu.']
      }
    ],
    sources: [BASEMENT_SRC],
    checked: '2026-11-04'
  },
  {
    slug: 'yard-drainage-downspouts-calgary',
    title: 'Yard Drainage in Calgary: Downspouts, Slope & Neighbours',
    h1: 'Fixing Yard Drainage in Calgary: Downspouts, Grading and Your Neighbours',
    description: 'Calgary lot drainage rules: who is responsible, the 2 m downspout rule, recommended slope away from the foundation, swales under fences and neighbours.',
    published: '2026-11-04',
    updated: '2026-11-04',
    image: '/assets/testimonials/photos/photo_084.jpg',
    imageAlt: 'White rock side yard with a dark river-rock dry creek bed beside a Calgary home, by Josan Construction & Landscaping',
    related: ['bobcat-service', 'lot-gardening', 'sod', 'rock'],
    intro: 'Water pooling against the foundation, a soggy corner of the yard or runoff flowing in from next door — drainage problems are common on Calgary lots, especially during spring melt. The City’s bylaws and homeowner guidelines are clear about who is responsible and what good drainage looks like.',
    sections: [
      {
        heading: 'Who is responsible for drainage?',
        paragraphs: ['Property owners are responsible for establishing and maintaining positive drainage on their lot — shaping the ground so surface water flows away from buildings without harming neighbouring properties or public infrastructure. Once a home is built, the City has a limited role: it doesn’t monitor later landscaping changes and doesn’t mediate neighbour disputes, unless a specific bylaw is broken.']
      },
      {
        heading: 'How much slope you need',
        paragraphs: ['The City’s homeowner guidelines say a minimum 2% slope is required for good drainage away from buildings, and a 5–10% slope is preferred, especially within 2 metres of the foundation. Over 2 metres, a 2% slope drops about 4 cm; a 5–10% slope drops 10 to 20 cm.']
      },
      {
        heading: 'Downspouts',
        bullets: [
          'Downspouts must end at least 2 metres (6.6 ft) from any sidewalk, road, pathway, alley, lane or surface drainage facility.',
          'Point them toward the front or back of the lot so water reaches the street or lane.',
          'Don’t aim them at a permanent structure, including a neighbour’s house or garage.'
        ]
      },
      {
        heading: 'Swales and fences',
        paragraphs: ['Keep drainage swales — the shallow channels that carry water along property lines — clear of blockages. If a fence is built over a swale, the City requires 15 cm (6 in) of clearance between the swale and the bottom of the fence.']
      },
      {
        heading: 'What can’t go into the storm drain',
        paragraphs: ['It is an offence to let prohibited materials into the storm system, including soil and sediment, grass and hedge clippings, sawdust, paint, soaps, hot tub water and motor oil. During landscaping work, keep topsoil and clippings off the street and out of the gutter.']
      },
      {
        heading: 'If the water is coming from next door',
        bullets: [
          'Work out whether the problem starts on your lot or your neighbour’s.',
          'Look for common causes, such as blocked drainage paths and swales or downspouts pointed the wrong way.',
          'Talk to your neighbour; if that doesn’t work, Calgary Mediating Services can help.',
          'Report a clear bylaw infraction to 311.',
          'If you can’t find the source, the City suggests getting help from a professional engineer, a reputable landscaper, a foundation specialist or a drainage expert.'
        ]
      },
      {
        heading: 'How Josan Construction & Landscaping can help',
        paragraphs: ['We regrade yards with our Bobcat, bring in topsoil and lay sod or rock landscaping across Calgary, Airdrie and Chestermere. Free estimates; we speak English, Hindi, Punjabi and Urdu.']
      }
    ],
    sources: [LOT_DRAINAGE_SRC, DRAINAGE_SRC, LOT_GRADING_SRC],
    checked: '2026-11-04'
  },
  {
    slug: 'yardsmart-water-wise-yard-calgary',
    title: 'Water-Wise Yards in Calgary: The City’s YardSmart Steps',
    h1: 'Planning a Water-Wise Yard in Calgary: The City’s Six YardSmart Steps',
    description: 'Calgary’s YardSmart steps in plain language: soil depth, lawn alternatives, local plants, mulch, rain barrels and watering wisely.',
    published: '2026-11-04',
    updated: '2026-11-04',
    image: '/assets/testimonials/photos/photo_055.jpg',
    imageAlt: 'Curved rock bed with shrubs beside a lawn and cedar fence in a Calgary yard by Josan Construction & Landscaping',
    related: ['rock', 'flower-bed', 'artificial-grass-installation-turf', 'sod'],
    intro: 'Between the year-round watering schedule and this fall’s Stage 4 restrictions, a Calgary yard that needs less water is easier to live with. The City’s YardSmart program sets out six steps for a yard that looks good on less water, and winter is a good time to plan.',
    sections: [
      {
        heading: 'Step 1: Design your yard',
        paragraphs: ['Start with a plan. The City offers a YardSmart planning guide and design workshops to help you lay out beds, lawn and hard surfaces before you dig.']
      },
      {
        heading: 'Step 2: Rethink the lawn',
        paragraphs: ['Consider replacing some lawn with groundcovers or other lawn alternatives that use less water and support pollinators. If you are keeping or laying grass, the City suggests asking your sod supplier about drought-tolerant turf.']
      },
      {
        heading: 'Step 3: Good soil, and lots of it',
        paragraphs: ['YardSmart recommends a base of at least eight inches (about 20 cm) of good-quality soil for a healthy garden or lawn, improved with compost. The City has a topsoil calculator to help you work out how much you need.']
      },
      {
        heading: 'Step 4: Choose plants that thrive in Calgary',
        paragraphs: ['The City publishes guides to perennials, native wildflowers, trees and shrubs, and groundcovers suited to local conditions.']
      },
      {
        heading: 'Step 5: Add mulch',
        paragraphs: ['Bark, wood chips or stone on top of the soil reduce evaporation, slow weed growth and decrease erosion. The City offers free mulch at the East Calgary Landfill.']
      },
      {
        heading: 'Step 6: Water wisely',
        bullets: [
          'When the regular schedule is in effect, water only on your three assigned days, between midnight and 10 a.m. or between 7 p.m. and 11:59 p.m.',
          'Use a rain barrel — a free source of soft, warm water for your yard.',
          'Water low and slow: target the roots with a watering can, soaker hose or drip irrigation.'
        ],
        after: 'During higher restriction stages — like the Stage 4 restrictions that started November 4, 2026 — outdoor watering may not be allowed at all, so always check the current stage first.'
      },
      {
        heading: 'How Josan Construction & Landscaping can help',
        paragraphs: ['We install rock landscaping, flower beds, sod and artificial turf across Calgary. Free estimates; we speak English, Hindi, Punjabi and Urdu.']
      }
    ],
    sources: [YARDSMART_SRC, WATER_SRC, RESTRICT_SRC],
    checked: '2026-11-04'
  }
]

export function getPost(slug) {
  return POSTS.find(p => p.slug === slug) || null
}

// Posts that mention a service, used for "Helpful guides" on service pages.
export function postsForService(serviceId) {
  return POSTS.filter(p => p.related.includes(serviceId))
}
