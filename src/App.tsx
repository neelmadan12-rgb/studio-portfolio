import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { Suspense, lazy, useEffect, useRef } from 'react'
import { BrowserRouter, Link, matchPath, useLocation } from 'react-router-dom'
import { About, Contact } from './components/AboutContact'
import { Intro, Nav, RoomUI } from './components/Chrome'
import { DEFAULT_THEME, Panel } from './components/Panel'
import { CategoryPage, ProjectPage, WorkIndex } from './components/WorkPages'
import { getCategory, roomExtras, type RoomObjectId } from './data/categories'
import { marshalLines } from './data/marshal'
import { getProject } from './data/projects'
import { site } from './data/site'
import { useDocumentTitle, useIsMobile, useReducedMotion } from './hooks/useMedia'
import { useStudio } from './state/store'
import { objectRoute } from './three/routes'

const Scene = lazy(() => import('./three/Scene'))

function resolve(pathname: string) {
  const proj = matchPath('/work/:category/:project', pathname)
  const cat = matchPath('/work/:category', pathname)
  if (proj) {
    const c = getCategory(proj.params.category)
    const p = getProject(proj.params.category, proj.params.project)
    if (c && p) return { kind: 'project' as const, key: `cat-${c.slug}`, object: c.object, theme: c.theme, c, p: p.slug }
  } else if (cat) {
    const c = getCategory(cat.params.category)
    if (c) return { kind: 'category' as const, key: `cat-${c.slug}`, object: c.object, theme: c.theme, c, p: '' }
  } else if (pathname === '/work') return { kind: 'work' as const, key: 'work', object: null }
  else if (pathname === '/about') return { kind: 'about' as const, key: 'about', object: roomExtras.about.object }
  else if (pathname === '/contact') return { kind: 'contact' as const, key: 'contact', object: roomExtras.contact.object }
  else if (pathname === '/') return { kind: 'room' as const, key: 'room', object: null }
  return { kind: 'missing' as const, key: 'missing', object: null }
}

function Shell() {
  const location = useLocation()
  const reduced = useReducedMotion()
  const mobile = useIsMobile()
  const entered = useStudio((s) => s.entered)
  const setEntered = useStudio((s) => s.setEntered)
  const setActive = useStudio((s) => s.setActive)
  const route = resolve(location.pathname)
  const prevKind = useRef<string | null>(null)

  // Deep links skip the threshold
  useEffect(() => {
    if (route.kind !== 'room' && !entered) setEntered(true)
    if (route.kind === 'room' && sessionStorage.getItem('studio-entered')) setEntered(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // The URL decides which drawer is open
  useEffect(() => {
    setActive((route.object as RoomObjectId | null) ?? null)
    if (route.kind === 'room') useStudio.getState().setCovered(false)
    if (route.kind === 'work' && prevKind.current === 'room') useStudio.getState().say(marshalLines.work[0])
    prevKind.current = route.kind
  }, [route.object, route.kind, setActive])

  // Scroll the editorial sheet to top on page change
  useEffect(() => {
    document.querySelector('.panel-scroll')?.scrollTo({ top: 0 })
  }, [location.pathname])

  useDocumentTitle(route.kind === 'room' ? site.seo.title : document.title)

  const fromRoom = prevKind.current === 'room' || prevKind.current === null
  const delay = route.object && fromRoom && entered ? (reduced ? 0.1 : 1.45) : 0.05

  let panel = null
  if (route.kind === 'work')
    panel = (
      <Panel key="work" label="Work index" closeLabel="Back to the studio" delay={0.2}>
        <WorkIndex />
      </Panel>
    )
  else if (route.kind === 'category' || route.kind === 'project') {
    const c = route.c
    const noun = c.object === 'cupboard' ? 'cupboard' : c.object.includes('drawer') ? 'drawer' : 'shelf'
    panel = (
      <Panel
        key={route.key}
        theme={c.theme}
        label={c.title}
        closeLabel={route.kind === 'project' ? `Back to ${c.title}` : `Close the ${noun}`}
        closeTo={route.kind === 'project' ? `/work/${c.slug}` : '/'}
        delay={delay}
      >
        <AnimatePresence mode="wait">
          <motion.div key={location.pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
            {route.kind === 'project' ? <ProjectPage category={c.slug} project={route.p} /> : <CategoryPage category={c.slug} />}
          </motion.div>
        </AnimatePresence>
      </Panel>
    )
  } else if (route.kind === 'about')
    panel = (
      <Panel key="about" label="About" closeLabel="Close the sketchbook" delay={delay} theme={{ ...DEFAULT_THEME, accent: '#a4472a' }}>
        <About />
      </Panel>
    )
  else if (route.kind === 'contact')
    panel = (
      <Panel key="contact" label="Contact" closeLabel="Back to the studio" delay={delay} theme={{ paper: '#efe4d2', ink: '#2a160e', accent: '#a4472a', muted: '#8d6c5b' }}>
        <Contact />
      </Panel>
    )
  else if (route.kind === 'missing')
    panel = (
      <Panel key="missing" label="Not found" closeLabel="Back to the studio">
        <div className="missing">
          <h1 className="display">
            Marshal looked everywhere. <em>Nothing here.</em>
          </h1>
          <Link to="/" className="btn-solid">
            Back to the studio
          </Link>
        </div>
      </Panel>
    )

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Nav />
      <main id="main" className="stage">
        <Suspense fallback={<div className="loading">Opening the studio…</div>}>
          <Scene view={route.kind === 'work' ? 'work' : 'room'} reduced={reduced} low={mobile} />
        </Suspense>
        <AnimatePresence>{entered && route.kind === 'room' && <RoomUI key="ui" routeFor={objectRoute} />}</AnimatePresence>
        <AnimatePresence>{panel}</AnimatePresence>
        <AnimatePresence>
          {!entered && route.kind === 'room' && (
            <Intro
              key="intro"
              onEnter={() => {
                sessionStorage.setItem('studio-entered', '1')
                setEntered(true)
              }}
            />
          )}
        </AnimatePresence>
      </main>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <Shell />
      </MotionConfig>
    </BrowserRouter>
  )
}
