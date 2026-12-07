import { motion } from 'framer-motion'
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStudio } from '../state/store'

export interface Theme {
  paper: string
  ink: string
  accent: string
  muted: string
  dark?: boolean
}

export const DEFAULT_THEME: Theme = { paper: '#170c15', ink: '#f3dbe6', accent: '#ff4f9e', muted: '#b08aa0', dark: true }

/** The editorial sheet that rises over the room, revealed through an arch. */
export function Panel({
  children,
  theme = DEFAULT_THEME,
  closeLabel,
  closeTo = '/',
  delay = 0,
  label,
}: {
  children: ReactNode
  theme?: Theme
  closeLabel: string
  closeTo?: string
  delay?: number
  label: string
}) {
  const navigate = useNavigate()
  const setCovered = useStudio((s) => s.setCovered)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && navigate(closeTo)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate, closeTo])

  const style = {
    '--paper': theme.paper,
    '--ink': theme.ink,
    '--accent': theme.accent,
    '--muted': theme.muted,
  } as CSSProperties

  return (
    <motion.div
      ref={ref}
      className={`panel ${theme.dark ? 'is-dark' : ''}`}
      style={style}
      role="dialog"
      aria-modal="false"
      aria-label={label}
      initial={{ clipPath: 'inset(100% 8% 0% 8% round 46vw 46vw 0px 0px)' }}
      animate={{ clipPath: 'inset(0% 0% 0% 0% round 0vw 0vw 0px 0px)', transition: { duration: 0.95, ease: [0.7, 0, 0.2, 1], delay } }}
      exit={{ clipPath: 'inset(100% 8% 0% 8% round 46vw 46vw 0px 0px)', transition: { duration: 0.7, ease: [0.7, 0, 0.3, 1] } }}
      onAnimationStart={(def) => {
        if (typeof def === 'object' && def && 'clipPath' in def && String((def as { clipPath: string }).clipPath).startsWith('inset(100%')) setCovered(false)
      }}
      onAnimationComplete={(def) => {
        if (typeof def === 'object' && def && 'clipPath' in def && String((def as { clipPath: string }).clipPath).startsWith('inset(0%')) setCovered(true)
      }}
    >
      <button className="panel-close" onClick={() => navigate(closeTo)}>
        <span>{closeLabel}</span>
        <svg viewBox="0 0 20 20" aria-hidden>
          <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>
      <div className="panel-fade" aria-hidden />
      <div className="panel-scroll">{children}</div>
    </motion.div>
  )
}

/** Marshal's little signature for quotes on editorial pages */
export function MarshalSays({ children }: { children: ReactNode }) {
  return (
    <blockquote className="marshal-says">
      <DogGlyph />
      <div>
        <p>“{children}”</p>
        <cite>Marshal, studio host</cite>
      </div>
    </blockquote>
  )
}

export function DogGlyph({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className="dog-glyph">
      <circle cx="32" cy="32" r="31" fill="#ff4f9e" opacity="0.9" />
      <path d="M18 22c-6 4-8 16-3 22 3 1 5-4 6-9" fill="#b97d3c" />
      <path d="M46 22c6 4 8 16 3 22-3 1-5-4-6-9" fill="#b97d3c" />
      <ellipse cx="32" cy="30" rx="15" ry="14" fill="#d49b52" />
      <ellipse cx="32" cy="40" rx="9" ry="7" fill="#efcb8f" />
      <ellipse cx="32" cy="36" rx="3.6" ry="2.6" fill="#1a1310" />
      <circle cx="26" cy="28" r="2.2" fill="#2a1709" />
      <circle cx="38" cy="28" r="2.2" fill="#2a1709" />
      <circle cx="26.8" cy="27.2" r="0.7" fill="#fff" />
      <circle cx="38.8" cy="27.2" r="0.7" fill="#fff" />
    </svg>
  )
}
