/**
 * PORTFOLIO CATEGORIES — the six drawers, cupboards and objects of the studio.
 *
 * `object` decides which piece of furniture opens this category in the 3D room.
 * Available objects: 'plan-drawer' | 'middle-drawer' | 'deep-drawer' | 'cupboard' | 'cine-camera' | 'wall'
 * `theme` gives each category its own visual identity on its editorial page.
 * `layout` picks the project grid style: 'mosaic' | 'feed' | 'cinema' | 'editorial' | 'manuscript' | 'playground'
 */
export type RoomObjectId =
  | 'plan-drawer'
  | 'middle-drawer'
  | 'deep-drawer'
  | 'cupboard'
  | 'cine-camera'
  | 'wall'
  | 'sketchbook'
  | 'laptop'

export type Layout = 'mosaic' | 'feed' | 'cinema' | 'editorial' | 'manuscript' | 'playground'

export interface Category {
  slug: string
  number: string
  title: string
  kicker: string
  intro: string
  disciplines: string[]
  object: RoomObjectId
  objectLabel: string
  location: string
  marshal: { hover: string; open: string }
  theme: { paper: string; ink: string; accent: string; muted: string; dark?: boolean }
  layout: Layout
}

export const categories: Category[] = [
  {
    slug: 'visual-communication',
    number: '01',
    title: 'Visual Communication',
    kicker: 'Emailers, layouts & graphic systems',
    intro:
      'The flat, careful work. Emailers, newsletters, website layouts, banners and lookbooks, built to sit quietly next to beautiful product.',
    disciplines: ['Emailers', 'Newsletters', 'Website layouts', 'Digital banners', 'Lookbooks', 'Graphic design'],
    object: 'plan-drawer',
    objectLabel: 'The plan drawer',
    location: 'Top drawer of the carved credenza',
    marshal: {
      hover: 'Top drawer. The flat, tidy one.',
      open: 'Lots of visual things in here. He gets carried away sometimes.',
    },
    theme: { paper: '#f6f1e7', ink: '#221a12', accent: '#b8862b', muted: '#8a7a63' },
    layout: 'mosaic',
  },
  {
    slug: 'social-digital',
    number: '02',
    title: 'Social & Digital',
    kicker: 'Strategy, content & campaigns',
    intro:
      'The thinking behind the grid. Social strategy, community, content calendars and campaigns that are planned like a season, not posted like a diary.',
    disciplines: [
      'Social media strategy',
      'Social media management',
      'Content creation',
      'Campaign planning',
      'Digital advertisements',
      'Content calendars',
    ],
    object: 'middle-drawer',
    objectLabel: 'The middle drawer',
    location: 'Middle drawer of the carved credenza',
    marshal: {
      hover: 'This one buzzes sometimes. Notifications, I think.',
      open: 'Apparently, there’s a strategy behind all those Instagram posts.',
    },
    theme: { paper: '#eef0f4', ink: '#141a2b', accent: '#3d4f7c', muted: '#6c7489' },
    layout: 'feed',
  },
  {
    slug: 'films-motion',
    number: '03',
    title: 'Films & Motion',
    kicker: 'Fashion films, reels & motion',
    intro:
      'Moving pictures. Fashion films, edits, reels and motion graphics, where the rhythm of a cut matters as much as the frame.',
    disciplines: ['Fashion films', 'Video editing', 'Reels', 'Motion graphics', 'Visual storytelling'],
    object: 'cine-camera',
    objectLabel: 'The old cine camera',
    location: 'Middle shelf, inside the arch',
    marshal: { hover: 'Don’t touch the camera. Kidding. Touch it.', open: 'Lights, camera, woof!' },
    theme: { paper: '#16130f', ink: '#f3ebdd', accent: '#d0603a', muted: '#9b8f7d', dark: true },
    layout: 'cinema',
  },
  {
    slug: 'art-direction',
    number: '04',
    title: 'Art Direction & Photoshoots',
    kicker: 'Concepts, moodboards & production',
    intro:
      'From the first reference to the last frame on set. Concepts, moodboards, shoot planning, production and everything that happens behind the camera.',
    disciplines: [
      'Photoshoot planning',
      'Creative concepts',
      'Moodboards',
      'Art direction',
      'Production',
      'Behind the scenes',
    ],
    object: 'cupboard',
    objectLabel: 'The jaali cupboard',
    location: 'Tall carved cupboard by the window',
    marshal: {
      hover: 'The big cupboard. Shoot days live in here.',
      open: 'These are some of his favourite days. Lots of cameras and people running around.',
    },
    theme: { paper: '#f3e9df', ink: '#2a160e', accent: '#a4472a', muted: '#8d6c5b' },
    layout: 'editorial',
  },
  {
    slug: 'words-stories',
    number: '05',
    title: 'Words & Stories',
    kicker: 'Copy, blogs & brand storytelling',
    intro:
      'The writing. Blogs, copy, newsletters and brand stories, for when a picture needs a sentence standing next to it.',
    disciplines: ['Blogs', 'Copywriting', 'Newsletters', 'Brand storytelling', 'Editorial content'],
    object: 'deep-drawer',
    objectLabel: 'The deep drawer',
    location: 'Bottom drawer of the carved credenza',
    marshal: {
      hover: 'Careful, this one’s mostly words.',
      open: 'He writes too. Long sentences. I prefer short ones. Like walk.',
    },
    theme: { paper: '#fbf8f1', ink: '#1c1a16', accent: '#5e6b3a', muted: '#7d7867' },
    layout: 'manuscript',
  },
  {
    slug: 'playground',
    number: '06',
    title: 'The Playground',
    kicker: 'Illustration & experiments',
    intro:
      'The work nobody asked for. Illustration, experimental graphics, personal projects and whatever happened on a slow Sunday.',
    disciplines: ['Illustrations', 'Experimental graphics', 'Personal projects', 'Visual experiments'],
    object: 'wall',
    objectLabel: 'The pin-up wall',
    location: 'The wall of frames above the credenza',
    marshal: {
      hover: 'The wall. Some of it is upside down on purpose.',
      open: 'This is where he keeps the stuff nobody asked for. My favourite.',
    },
    theme: { paper: '#efe6d3', ink: '#1f2a1c', accent: '#c4562f', muted: '#6f7a5c' },
    layout: 'playground',
  },
]

/** Non-category objects in the room */
export const roomExtras: Record<'about' | 'contact', { object: RoomObjectId; label: string; route: string }> = {
  about: { object: 'sketchbook', label: 'About — the sketchbook', route: '/about' },
  contact: { object: 'laptop', label: 'Contact — the laptop', route: '/contact' },
}

export const getCategory = (slug?: string) => categories.find((c) => c.slug === slug)
export const categoryForObject = (id: RoomObjectId) => categories.find((c) => c.object === id)
