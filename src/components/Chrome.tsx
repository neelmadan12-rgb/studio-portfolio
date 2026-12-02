import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { categories, roomExtras, type RoomObjectId } from '../data/categories'
import { site } from '../data/site'
import { useStudio } from '../state/store'

export function Nav() {
  const links = [
    ['/', 'Home'],
    ['/work', 'Work'],
    ['/about', 'About'],
    ['/contact', 'Contact'],
  ]
  return (
    <header className="nav">
      <Link to="/" className="brand" aria-label={`${site.name} — home`}>
        <span className="brand-name">{site.name}</span>
        <span className="brand-role">{site.role}</span>
      </Link>
      <nav aria-label="Main">
        <ul>
          {links.map(([to, label]) => (
            <li key={to}>
              <NavLink to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'is-active' : '')}>
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}

/** The threshold: an arch-shaped doorway into the studio */
export function Intro({ onEnter }: { onEnter: () => void }) {
  const navigate = useNavigate()
  const [h1, h2] = site.intro.headline
  return (
    <motion.section
      className="intro"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.9, delay: 0.5 } }}
      aria-label="Welcome"
    >
      <motion.div className="intro-arch" exit={{ scale: 7, transition: { duration: 1.3, ease: [0.7, 0, 0.2, 1] } }} />
      <div className="intro-copy">
        <motion.p className="eyebrow" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.8 }}>
          {site.intro.eyebrow}
        </motion.p>
        <h1 className="intro-title">
          <motion.span initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.9 }}>
            {h1}
          </motion.span>
          <motion.em initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55, duration: 0.9 }}>
            {h2}
          </motion.em>
        </h1>
        <motion.p className="intro-role" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8, duration: 0.8 }}>
          <strong>{site.name}</strong> — {site.role}. {site.positioning}
        </motion.p>
        <motion.p className="intro-body" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.95, duration: 0.8 }}>
          {site.intro.body}
        </motion.p>
        <motion.div className="intro-actions" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1, duration: 0.8 }}>
          <button className="btn-solid" onClick={onEnter} autoFocus>
            {site.intro.enter}
          </button>
          <button
            className="btn-link"
            onClick={() => {
              onEnter()
              navigate('/work')
            }}
          >
            {site.intro.skip} →
          </button>
        </motion.div>
      </div>
    </motion.section>
  )
}

const ROOM_ITEMS: { id: RoomObjectId; num: string; title: string }[] = [
  ...categories.map((c) => ({ id: c.object, num: c.number, title: c.title })),
  { id: roomExtras.about.object, num: 'i', title: 'About' },
  { id: roomExtras.contact.object, num: '@', title: 'Contact' },
]

/** Room HUD: a hint, and a key to every interactive object (also the accessible way in) */
export function RoomUI({ routeFor }: { routeFor: (id: RoomObjectId) => string }) {
  const navigate = useNavigate()
  const hovered = useStudio((s) => s.hovered)
  const setHovered = useStudio((s) => s.setHovered)
  const [hint, setHint] = useState(true)
  useEffect(() => {
    if (hovered) setHint(false)
  }, [hovered])
  return (
    <motion.div className="room-ui" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.6 } }} exit={{ opacity: 0 }}>
      <AnimatePresence>
        {hint && (
          <motion.p className="room-hint" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0, transition: { delay: 1.6 } }} exit={{ opacity: 0 }}>
            <span className="pulse" aria-hidden /> Hover or tap the brass numbers to open drawers and cupboards. Marshal likes to be clicked, too.
          </motion.p>
        )}
      </AnimatePresence>
      <nav className="room-key" aria-label="Studio contents">
        <span className="room-key-label">In the studio</span>
        <ul>
          {ROOM_ITEMS.map((it) => (
            <li key={it.id}>
              <button
                className={hovered === it.id ? 'is-hovered' : ''}
                onMouseEnter={() => setHovered(it.id)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(it.id)}
                onBlur={() => setHovered(null)}
                onClick={() => navigate(routeFor(it.id))}
              >
                <span className="k-num">{it.num}</span>
                <span className="k-title">{it.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </motion.div>
  )
}
