import { motion } from 'framer-motion'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { about } from '../data/about'
import { marshalLines } from '../data/marshal'
import { site } from '../data/site'
import { useDocumentTitle } from '../hooks/useMedia'
import { Media } from './Media'
import { DogGlyph, MarshalSays } from './Panel'

const rise = { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 } }
const t = (i: number) => ({ duration: 0.8, ease: [0.2, 0.7, 0.2, 1] as const, delay: 0.2 + i * 0.08 })

export function About() {
  useDocumentTitle(`About — ${site.name}`)
  return (
    <div className="about">
      <header className="about-head">
        <motion.p className="eyebrow" {...rise} transition={t(0)}>
          About · the sketchbook on the table
        </motion.p>
        <motion.h1 className="display" {...rise} transition={t(1)}>
          {about.title.split(' ').slice(0, -2).join(' ')} <em>{about.title.split(' ').slice(-2).join(' ')}</em>
        </motion.h1>
        <MarshalSays>{marshalLines.about[0]}</MarshalSays>
      </header>

      <section className="about-intro">
        <div className="about-text">
          <p className="role">{site.role}</p>
          {about.intro.map((p, i) => (
            <motion.p key={i} className={i === 0 ? 'lede' : ''} {...rise} transition={t(i + 2)}>
              {p}
            </motion.p>
          ))}
        </div>
        <div className="about-photos">
          {about.photos.map((ph, i) => (
            <Media key={i} media={{ type: 'image', alt: ph.alt, ratio: ph.ratio }} seed={`about-${i}`} className={`ap-${i}`} />
          ))}
        </div>
      </section>

      <section className="philosophy">
        <h2 className="eyebrow">{about.philosophy.heading}</h2>
        <ol>
          {about.philosophy.lines.map((l, i) => (
            <li key={i}>
              <span>{String(i + 1).padStart(2, '0')}</span>
              {l}
            </li>
          ))}
        </ol>
      </section>

      <section className="about-cols">
        <div>
          <h2 className="eyebrow">Experience</h2>
          <ul className="exp">
            {about.experience.map((e, i) => (
              <li key={i}>
                <strong>{e.role}</strong>
                <span>{e.place}</span>
                <em>{e.years}</em>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="eyebrow">Areas of expertise</h2>
          <div className="expertise">
            {about.expertise.map((g) => (
              <div key={g.group}>
                <h3>{g.group}</h3>
                <ul>
                  {g.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h2 className="eyebrow">Interests & inspirations</h2>
          <ul className="interests">
            {about.interests.map((it) => (
              <li key={it}>{it}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="marshal-note">
        <DogGlyph size={72} />
        <p>{about.marshalNote}</p>
      </section>

      <footer className="cat-foot">
        <Link to="/" className="btn-ghost">
          ← Back to the studio
        </Link>
        <Link to="/contact" className="next-drawer">
          <span className="eyebrow">Next</span>
          <span className="next-title">Let’s talk →</span>
        </Link>
      </footer>
    </div>
  )
}

export function Contact() {
  useDocumentTitle(`Contact — ${site.name}`)
  const [name, setName] = useState('')
  const [msg, setMsg] = useState('')
  const send = (e: FormEvent) => {
    e.preventDefault()
    const subject = encodeURIComponent(`Hello from ${name || 'your website'}`)
    const body = encodeURIComponent(msg)
    window.location.href = `mailto:${site.contact.email}?subject=${subject}&body=${body}`
  }
  return (
    <div className="contact">
      <div className="contact-main">
        <motion.p className="eyebrow" {...rise} transition={t(0)}>
          Contact · the laptop
        </motion.p>
        <motion.h1 className="display" {...rise} transition={t(1)}>
          {marshalLines.contactOutro[0]}
          <br />
          <em>{marshalLines.contactOutro[1]}</em>
        </motion.h1>
        <MarshalSays>{marshalLines.contact[0]}</MarshalSays>
      </div>
      <div className="contact-grid">
        <motion.ul className="contact-links" {...rise} transition={t(3)}>
          <li>
            <span className="eyebrow">Email</span>
            <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
          </li>
          <li>
            <span className="eyebrow">LinkedIn</span>
            <a href={site.contact.linkedin} target="_blank" rel="noreferrer">
              {site.contact.linkedinLabel}
            </a>
          </li>
          <li>
            <span className="eyebrow">Instagram</span>
            <a href={site.contact.instagram} target="_blank" rel="noreferrer">
              {site.contact.instagramLabel}
            </a>
          </li>
          <li className="small">
            <span className="eyebrow">Based in</span>
            {site.contact.location}
          </li>
          <li className="small">
            <span className="eyebrow">Availability</span>
            {site.contact.availability}
          </li>
        </motion.ul>
        <motion.form className="note-form" onSubmit={send} {...rise} transition={t(4)}>
          <p className="eyebrow">Or leave a note</p>
          <label>
            <span>Your name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          </label>
          <label>
            <span>What do you have in mind?</span>
            <textarea value={msg} onChange={(e) => setMsg(e.target.value)} rows={5} />
          </label>
          <button type="submit" className="btn-solid">
            Write the email →
          </button>
          <p className="fine">Opens your email app with the note filled in. Nothing is stored on this site.</p>
        </motion.form>
      </div>
      <footer className="cat-foot">
        <Link to="/" className="btn-ghost">
          ← Back to the studio
        </Link>
      </footer>
    </div>
  )
}
