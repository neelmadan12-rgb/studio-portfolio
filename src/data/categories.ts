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
      hover: 'Top drawer! The flat, tidy one. Very fancy.',
      open: 'Lots of visual things in here. He gets carried away sometimes.',
    },
    theme: { paper: '#1a0d18', ink: '#f3dbe6', accent: '#ff4f9e', muted: '#b08aa0', dark: true },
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
      hover: 'This one buzzes. Notifications. So many notifications.',
      open: 'Apparently, there’s a strategy behind all those Instagram posts.',
    },
    theme: { paper: '#0f1424', ink: '#e4e6f5', accent: '#2fb5c9', muted: '#8c93b3', dark: true },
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
    theme: { paper: '#0d090b', ink: '#f3e2d8', accent: '#ff7a3d', muted: '#a18d86', dark: true },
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
      hover: 'The big cupboard! Shoot days live in here.',
      open: 'These are some of his favourite days. Lots of cameras and people running around.',
    },
    theme: { paper: '#1c0c10', ink: '#f6e2d6', accent: '#ffb627', muted: '#b4958a', dark: true },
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
      hover: 'Careful, this one’s mostly words. Big ones.',
      open: 'He writes too. Long sentences. I prefer short ones. Like walk.',
    },
    theme: { paper: '#0c1612', ink: '#e2f0e8', accent: '#1fbf8f', muted: '#86a597', dark: true },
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
      hover: 'The wall! Some of it is upside down on purpose. Probably.',
      open: 'This is where he keeps the stuff nobody asked for. My favourite.',
    },
    theme: { paper: '#1e0a1d', ink: '#f6dcef', accent: '#c86bff', muted: '#b08ab0', dark: true },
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
