/**
 * PROJECTS — every project shown in the studio.
 *
 * HOW TO ADD YOUR REAL WORK
 * 1. Put images / videos in  /public/work/<category-slug>/  (e.g. public/work/films-motion/monsoon-01.jpg)
 * 2. Copy one of the entries below, change the text, and point `src` at your file: '/work/films-motion/monsoon-01.jpg'
 * 3. Set `placeholder: false`.
 * Any media without a `src` is drawn as a clearly labelled placeholder, so the layout never breaks.
 *
 * Videos: use `src` for an .mp4 file in /public, or `embed` for a YouTube / Vimeo embed URL.
 * Ratios are written like CSS aspect ratios: '4/5', '16/9', '9/16', '3/4', '1/1', '21/9'.
 */

export type Media =
  | { type: 'image'; src?: string; alt: string; ratio: string; caption?: string }
  | { type: 'video'; src?: string; embed?: string; poster?: string; alt: string; ratio: string; caption?: string }

export interface Project {
  slug: string
  category: string
  title: string
  client: string
  year: string
  role: string
  brief: string
  concept: string
  execution: string
  output: string
  cover: Media
  gallery: Media[]
  placeholder: boolean
}

// Shared placeholder copy. Replace per project.
const BRIEF = '[Placeholder] What the brand needed, in two or three sentences. Keep it plain.'
const CONCEPT = '[Placeholder] The idea in one line, then a short paragraph on why it suited the brand.'
const EXECUTION = '[Placeholder] How it was made: team, process, formats, a decision you are proud of.'
const OUTPUT = '[Placeholder] What shipped: formats, channels, number of assets. Add results only if you can share them.'
const CLIENT = 'Brand name [placeholder]'
const YEAR = '20XX'

const img = (alt: string, ratio: string, caption?: string): Media => ({ type: 'image', alt, ratio, caption })
const vid = (alt: string, ratio: string, caption?: string): Media => ({ type: 'video', alt, ratio, caption })

const base = { client: CLIENT, year: YEAR, brief: BRIEF, concept: CONCEPT, execution: EXECUTION, output: OUTPUT, placeholder: true }

export const projects: Project[] = [
  // ─── 01 VISUAL COMMUNICATION ─────────────────────────────
  {
    ...base,
    slug: 'seasonal-emailer-series',
    category: 'visual-communication',
    title: 'Seasonal Emailer Series',
    role: 'Design, layout, art direction',
    cover: img('Long-format emailer design', '3/4'),
    gallery: [img('Emailer, full length', '9/16', 'Emailer 01'), img('Emailer detail', '4/5'), img('Mobile view', '9/16'), img('Product grid', '1/1')],
  },
  {
    ...base,
    slug: 'collection-lookbook',
    category: 'visual-communication',
    title: 'Collection Lookbook',
    role: 'Layout, typography, retouch direction',
    cover: img('Lookbook spread', '16/10'),
    gallery: [img('Cover', '3/4'), img('Spread 01', '16/10'), img('Spread 02', '16/10'), img('Detail', '4/5')],
  },
  {
    ...base,
    slug: 'website-launch-layouts',
    category: 'visual-communication',
    title: 'Website Launch Layouts',
    role: 'Website layout, banners',
    cover: img('Homepage layout', '16/9'),
    gallery: [img('Homepage', '16/9'), img('Banner set', '21/9'), img('Mobile homepage', '9/16'), img('Category page', '4/5')],
  },
  {
    ...base,
    slug: 'newsletter-system',
    category: 'visual-communication',
    title: 'Newsletter System',
    role: 'Template design, graphic system',
    cover: img('Newsletter template', '4/5'),
    gallery: [img('Template A', '9/16'), img('Template B', '9/16'), img('Modules', '1/1')],
  },

  // ─── 02 SOCIAL & DIGITAL ─────────────────────────────────
  {
    ...base,
    slug: 'festive-campaign-plan',
    category: 'social-digital',
    title: 'Festive Campaign Plan',
    role: 'Campaign planning, content strategy',
    cover: img('Campaign key visual', '4/5'),
    gallery: [img('Grid plan', '1/1'), img('Story frames', '9/16'), img('Post 01', '4/5'), img('Post 02', '4/5')],
  },
  {
    ...base,
    slug: 'instagram-grid-strategy',
    category: 'social-digital',
    title: 'Instagram Grid Strategy',
    role: 'Social strategy, management',
    cover: img('Instagram grid', '1/1'),
    gallery: [img('Grid, month one', '1/1'), img('Content pillars', '16/9'), img('Reel cover set', '9/16')],
  },
  {
    ...base,
    slug: 'content-calendar',
    category: 'social-digital',
    title: 'Content Calendar & Pillars',
    role: 'Strategy, calendar, copy',
    cover: img('Content calendar', '16/10'),
    gallery: [img('Calendar view', '16/10'), img('Pillar boards', '4/5'), img('Story templates', '9/16')],
  },
  {
    ...base,
    slug: 'digital-ad-set',
    category: 'social-digital',
    title: 'Digital Ad Set',
    role: 'Ad design, copy, variations',
    cover: img('Ad creative', '9/16'),
    gallery: [img('Story ad', '9/16'), img('Feed ad', '4/5'), img('Display banners', '21/9')],
  },

  // ─── 03 FILMS & MOTION ───────────────────────────────────
  {
    ...base,
    slug: 'fashion-film',
    category: 'films-motion',
    title: 'Fashion Film',
    role: 'Concept, edit, colour',
    cover: vid('Fashion film', '21/9'),
    gallery: [vid('Full film', '16/9', 'Film — 60s'), img('Still 01', '21/9'), img('Still 02', '4/5'), img('Still 03', '4/5')],
  },
  {
    ...base,
    slug: 'reels-series',
    category: 'films-motion',
    title: 'Reels Series',
    role: 'Edit, motion, music selection',
    cover: vid('Reel', '9/16'),
    gallery: [vid('Reel 01', '9/16'), vid('Reel 02', '9/16'), vid('Reel 03', '9/16')],
  },
  {
    ...base,
    slug: 'motion-identity',
    category: 'films-motion',
    title: 'Motion Graphics Kit',
    role: 'Motion design',
    cover: vid('Motion graphics', '16/9'),
    gallery: [vid('Logo sting', '16/9'), img('Frames', '16/9'), img('Type in motion', '1/1')],
  },

  // ─── 04 ART DIRECTION & PHOTOSHOOTS ──────────────────────
  {
    ...base,
    slug: 'campaign-shoot',
    category: 'art-direction',
    title: 'Campaign Shoot',
    role: 'Art direction, shoot planning',
    cover: img('Campaign image', '16/9'),
    gallery: [img('Hero frame', '21/9'), img('Portrait', '3/4'), img('Portrait', '3/4'), img('Detail', '1/1'), img('Behind the scenes', '4/5')],
  },
  {
    ...base,
    slug: 'moodboard-to-set',
    category: 'art-direction',
    title: 'From Moodboard to Set',
    role: 'Concept, moodboards, styling references',
    cover: img('Moodboard', '4/5'),
    gallery: [img('Moodboard', '16/10'), img('Location recce', '4/5'), img('Set', '16/9')],
  },
  {
    ...base,
    slug: 'production-diary',
    category: 'art-direction',
    title: 'Production Diary',
    role: 'Production, call sheets, BTS',
    cover: img('Behind the scenes', '3/4'),
    gallery: [img('Call sheet', '3/4'), img('BTS 01', '4/5'), img('BTS 02', '4/5'), img('Wrap', '16/9')],
  },

  // ─── 05 WORDS & STORIES ──────────────────────────────────
  {
    ...base,
    slug: 'brand-journal',
    category: 'words-stories',
    title: 'Brand Journal',
    role: 'Blog writing, editing',
    cover: img('Journal page', '4/5'),
    gallery: [img('Article layout', '4/5'), img('Pull quote', '16/9')],
  },
  {
    ...base,
    slug: 'collection-copy',
    category: 'words-stories',
    title: 'Collection Copy',
    role: 'Copywriting, product storytelling',
    cover: img('Product copy', '1/1'),
    gallery: [img('Product page', '4/5'), img('Campaign lines', '16/9')],
  },
  {
    ...base,
    slug: 'newsletter-letters',
    category: 'words-stories',
    title: 'Letters from the Studio',
    role: 'Newsletter writing',
    cover: img('Newsletter', '3/4'),
    gallery: [img('Letter 01', '3/4'), img('Letter 02', '3/4')],
  },

  // ─── 06 THE PLAYGROUND ───────────────────────────────────
  {
    ...base,
    slug: 'botanical-studies',
    category: 'playground',
    client: 'Personal project',
    title: 'Botanical Studies',
    role: 'Illustration',
    cover: img('Botanical illustration', '3/4'),
    gallery: [img('Study 01', '3/4'), img('Study 02', '3/4'), img('Study 03', '1/1')],
  },
  {
    ...base,
    slug: 'type-experiments',
    category: 'playground',
    client: 'Personal project',
    title: 'Type Experiments',
    role: 'Experimental graphics',
    cover: img('Type poster', '4/5'),
    gallery: [img('Poster 01', '4/5'), img('Poster 02', '4/5'), img('Animated type', '1/1')],
  },
  {
    ...base,
    slug: 'collage-sundays',
    category: 'playground',
    client: 'Personal project',
    title: 'Collage Sundays',
    role: 'Collage, mixed media',
    cover: img('Collage', '1/1'),
    gallery: [img('Collage 01', '1/1'), img('Collage 02', '4/5'), img('Collage 03', '3/4')],
  },
  {
    ...base,
    slug: 'block-print-patterns',
    category: 'playground',
    client: 'Personal project',
    title: 'Block-print Patterns',
    role: 'Pattern design',
    cover: img('Pattern', '4/5'),
    gallery: [img('Pattern 01', '1/1'), img('Pattern 02', '1/1'), img('Swatch', '4/5')],
  },
]

export const projectsFor = (category: string) => projects.filter((p) => p.category === category)
export const getProject = (category?: string, slug?: string) =>
  projects.find((p) => p.category === category && p.slug === slug)
