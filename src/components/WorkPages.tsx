import { motion } from 'framer-motion'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { categories, getCategory, type Category } from '../data/categories'
import { marshalLines } from '../data/marshal'
import { getProject, projectsFor, type Project } from '../data/projects'
import { site } from '../data/site'
import { useDocumentTitle } from '../hooks/useMedia'
import { Media } from './Media'
import { MarshalSays } from './Panel'

const rise = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
}
const stagger = (i: number, base = 0.15) => ({ duration: 0.8, ease: [0.2, 0.7, 0.2, 1] as const, delay: base + i * 0.07 })

/* ── /work ──────────────────────────────────────────────── */
export function WorkIndex() {
  useDocumentTitle(`Work — ${site.name}`)
  const [hover, setHover] = useState<Category | null>(null)
  return (
    <div className="work-index">
      <header className="page-head">
        <p className="eyebrow">The index · six drawers</p>
        <h1 className="display">
          Everything in the <em>studio</em>, in one place.
        </h1>
        <MarshalSays>{marshalLines.work[0]}</MarshalSays>
      </header>
      <ol className="index-list" onMouseLeave={() => setHover(null)}>
        {categories.map((c, i) => (
          <motion.li key={c.slug} {...rise} transition={stagger(i)} onMouseEnter={() => setHover(c)}>
            <Link to={`/work/${c.slug}`} className="index-row" style={{ ['--row-accent' as string]: c.theme.accent }}>
              <span className="index-num">{c.number}</span>
              <span className="index-title">{c.title}</span>
              <span className="index-kicker">{c.kicker}</span>
              <span className="index-where">{c.location}</span>
              <span className="index-count">{projectsFor(c.slug).length} projects</span>
            </Link>
          </motion.li>
        ))}
      </ol>
      <div className={`index-preview ${hover ? 'is-on' : ''}`} aria-hidden>
        {hover && (
          <Media
            key={hover.slug}
            media={projectsFor(hover.slug)[0]?.cover ?? { type: 'image', alt: hover.title, ratio: '4/5' }}
            seed={hover.slug}
            accent={hover.theme.accent}
            dark={hover.theme.dark}
          />
        )}
      </div>
      <p className="index-foot">
        Prefer to wander? <Link to="/">Go back into the studio</Link> and open the drawers yourself.
      </p>
    </div>
  )
}

/* ── /work/:category ────────────────────────────────────── */
function ProjectCard({ p, c, i }: { p: Project; c: Category; i: number }) {
  return (
    <motion.article className={`card card-${i}`} {...rise} transition={stagger(i, 0.35)}>
      <Link to={`/work/${c.slug}/${p.slug}`} className="card-link">
        <Media media={p.cover} seed={p.slug} accent={c.theme.accent} dark={c.theme.dark} />
        <div className="card-meta">
          <span className="card-num">
            {c.number}.{String(i + 1).padStart(2, '0')}
          </span>
          <h3 className="card-title">{p.title}</h3>
          <span className="card-sub">
            {p.client} · {p.year}
          </span>
        </div>
      </Link>
    </motion.article>
  )
}

export function CategoryPage({ category }: { category: string }) {
  const c = getCategory(category)!
  useDocumentTitle(`${c.title} — ${site.name}`, c.intro)
  const list = projectsFor(c.slug)
  const idx = categories.indexOf(c)
  const next = categories[(idx + 1) % categories.length]
  return (
    <div className={`category layout-${c.layout}`}>
      <header className="cat-head">
        <motion.span className="cat-number" {...rise} transition={stagger(0, 0.2)}>
          {c.number}
        </motion.span>
        <div className="cat-titles">
          <motion.p className="eyebrow" {...rise} transition={stagger(1, 0.2)}>
            {c.objectLabel} · {c.kicker}
          </motion.p>
          <motion.h1 className="display" {...rise} transition={stagger(2, 0.2)}>
            {c.title}
          </motion.h1>
          <motion.p className="cat-intro" {...rise} transition={stagger(3, 0.2)}>
            {c.intro}
          </motion.p>
          <motion.ul className="tags" {...rise} transition={stagger(4, 0.2)}>
            {c.disciplines.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </motion.ul>
        </div>
        <motion.div className="cat-marshal" {...rise} transition={stagger(5, 0.2)}>
          <MarshalSays>{c.marshal.open}</MarshalSays>
        </motion.div>
      </header>

      <section className="grid" aria-label={`${c.title} projects`}>
        {list.map((p, i) => (
          <ProjectCard key={p.slug} p={p} c={c} i={i} />
        ))}
      </section>

      <footer className="cat-foot">
        <Link to="/" className="btn-ghost">
          ← Close the {c.object === 'cupboard' ? 'cupboard' : c.object.includes('drawer') ? 'drawer' : 'shelf'} and return to the studio
        </Link>
        <Link to={`/work/${next.slug}`} className="next-drawer">
          <span className="eyebrow">Next</span>
          <span className="next-title">
            {next.number} — {next.title} →
          </span>
        </Link>
      </footer>
    </div>
  )
}

/* ── /work/:category/:project ───────────────────────────── */
export function ProjectPage({ category, project }: { category: string; project: string }) {
  const c = getCategory(category)!
  const p = getProject(category, project)!
  useDocumentTitle(`${p.title} — ${c.title} — ${site.name}`, p.brief)
  const list = projectsFor(c.slug)
  const i = list.indexOf(p)
  const prev = list[(i - 1 + list.length) % list.length]
  const next = list[(i + 1) % list.length]
  const sections: [string, string][] = [
    ['Brief', p.brief],
    ['Concept', p.concept],
    ['Execution', p.execution],
    ['Final output', p.output],
  ]
  return (
    <article className="project" key={p.slug}>
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/">Studio</Link> / <Link to={`/work/${c.slug}`}>{c.title}</Link> / <span>{p.title}</span>
      </nav>
      <header className="proj-head">
        <motion.h1 className="display" {...rise} transition={stagger(0, 0.1)}>
          {p.title}
        </motion.h1>
        {p.placeholder && <span className="ph-flag">Placeholder project — replace in src/data/projects.ts</span>}
        <motion.dl className="meta" {...rise} transition={stagger(1, 0.1)}>
          <div>
            <dt>Client / brand</dt>
            <dd>{p.client}</dd>
          </div>
          <div>
            <dt>Year</dt>
            <dd>{p.year}</dd>
          </div>
          <div>
            <dt>Category</dt>
            <dd>{c.title}</dd>
          </div>
          <div>
            <dt>My role</dt>
            <dd>{p.role}</dd>
          </div>
        </motion.dl>
      </header>
      <motion.div className="proj-hero" initial={{ opacity: 0, scale: 1.02 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.1, ease: [0.2, 0.7, 0.2, 1] }}>
        <Media media={p.cover} seed={p.slug} accent={c.theme.accent} dark={c.theme.dark} className="full" />
      </motion.div>
      <section className="proj-body">
        {sections.map(([h, t]) => (
          <div className="proj-section" key={h}>
            <h2>{h}</h2>
            <p>{t}</p>
          </div>
        ))}
      </section>
      <section className="gallery" aria-label="Images and films">
        {p.gallery.map((m, k) => (
          <figure className={`g g-${k % 5}`} key={k}>
            <Media media={m} seed={`${p.slug}-${k}`} accent={c.theme.accent} dark={c.theme.dark} />
            {m.caption && <figcaption>{m.caption}</figcaption>}
          </figure>
        ))}
      </section>
      <nav className="proj-nav" aria-label="More projects">
        <Link to={`/work/${c.slug}/${prev.slug}`}>
          <span className="eyebrow">Previous</span>
          <span>{prev.title}</span>
        </Link>
        <Link to={`/work/${c.slug}`} className="proj-back">
          Back to the drawer
        </Link>
        <Link to={`/work/${c.slug}/${next.slug}`} className="right">
          <span className="eyebrow">Next</span>
          <span>{next.title}</span>
        </Link>
      </nav>
    </article>
  )
}
