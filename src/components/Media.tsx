import { useMemo } from 'react'
import type { Media as MediaT } from '../data/projects'

function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

const PALETTE = ['#a4472a', '#3d4f7c', '#b8862b', '#5e6b3a', '#c4562f', '#2a160e', '#e9dfcb']

/**
 * Generative placeholder artwork — an abstract composition in the studio palette,
 * always labelled PLACEHOLDER so it can never be mistaken for real work.
 */
export function PlaceholderArt({ seed, ratio, label, accent, dark }: { seed: string; ratio: string; label: string; accent?: string; dark?: boolean }) {
  const art = useMemo(() => {
    const h = hash(seed)
    const r = (n: number) => ((h >>> (n * 3)) % 1000) / 1000
    const [rw, rh] = ratio.split('/').map(Number)
    const W = 1000
    const H = Math.round((W * rh) / rw)
    const bg = dark ? '#221d18' : ['#efe6d6', '#e8e1d3', '#f1e8da', '#e6dccb'][h % 4]
    const c1 = accent ?? PALETTE[h % PALETTE.length]
    const c2 = PALETTE[(h >> 4) % PALETTE.length]
    const motif = h % 5
    return { W, H, bg, c1, c2, motif, r }
  }, [seed, ratio, accent, dark])
  const { W, H, bg, c1, c2, motif, r } = art
  const m = Math.min(W, H)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="ph-svg" aria-hidden>
      <rect width={W} height={H} fill={bg} />
      {motif === 0 && (
        // arch window with a sun
        <>
          <path d={`M ${W * 0.28} ${H} V ${H * 0.5} A ${W * 0.22} ${W * 0.22} 0 0 1 ${W * 0.72} ${H * 0.5} V ${H} Z`} fill={c1} opacity="0.9" />
          <circle cx={W * (0.35 + r(1) * 0.3)} cy={H * 0.3} r={m * 0.09} fill={c2} opacity="0.85" />
        </>
      )}
      {motif === 1 && (
        // stacked stripes like a folded textile
        <>
          {Array.from({ length: 7 }, (_, i) => (
            <rect key={i} x={0} y={H * (0.15 + i * 0.1)} width={W} height={H * 0.035} fill={i % 2 ? c1 : c2} opacity={0.75} />
          ))}
          <rect x={W * 0.1} y={H * 0.1} width={W * 0.8} height={H * 0.8} fill="none" stroke={c1} strokeWidth={4} />
        </>
      )}
      {motif === 2 && (
        // block-print butis
        <>
          {Array.from({ length: 48 }, (_, i) => {
            const x = ((i % 8) + 0.5 + (Math.floor(i / 8) % 2) * 0.5) * (W / 8)
            const y = (Math.floor(i / 8) + 0.5) * (H / 6)
            return (
              <g key={i} transform={`translate(${x} ${y})`}>
                {[0, 60, 120, 180, 240, 300].map((a) => (
                  <ellipse key={a} rx={m * 0.012} ry={m * 0.028} cy={-m * 0.026} fill={c1} transform={`rotate(${a})`} opacity="0.8" />
                ))}
                <circle r={m * 0.01} fill={c2} />
              </g>
            )
          })}
        </>
      )}
      {motif === 3 && (
        // figure-on-plinth composition (a stand-in for a campaign photograph)
        <>
          <rect x={0} y={H * 0.72} width={W} height={H * 0.28} fill={c2} opacity="0.25" />
          <ellipse cx={W * (0.4 + r(2) * 0.2)} cy={H * 0.34} rx={m * 0.07} ry={m * 0.085} fill={c1} />
          <path d={`M ${W * 0.5 - m * 0.16} ${H * 0.8} Q ${W * 0.5} ${H * 0.35} ${W * 0.5 + m * 0.16} ${H * 0.8} Z`} fill={c1} opacity="0.9" transform={`translate(${(r(2) - 0.5) * W * 0.2} 0)`} />
        </>
      )}
      {motif === 4 && (
        // large type-like blocks
        <>
          <circle cx={W * 0.3} cy={H * 0.45} r={m * 0.26} fill={c1} opacity="0.85" />
          <rect x={W * 0.45} y={H * 0.25} width={W * 0.35} height={H * 0.5} fill={c2} opacity="0.8" />
          <rect x={W * 0.12} y={H * 0.82} width={W * 0.5} height={H * 0.02} fill={c2} />
        </>
      )}
      <text x={W * 0.04} y={H - m * 0.05} fontSize={Math.max(16, Math.min(W, H * 1.4) * 0.019)} fill={dark ? '#efe6d6' : '#2a2219'} opacity="0.8" fontFamily="Manrope Variable, system-ui" letterSpacing="2">
        PLACEHOLDER · {ratio.replace('/', ':')} · {label.toUpperCase()}
      </text>
    </svg>
  )
}

export function Media({ media, seed, accent, dark, className = '' }: { media: MediaT; seed: string; accent?: string; dark?: boolean; className?: string }) {
  const style = { aspectRatio: media.ratio }
  if (media.type === 'image' && media.src)
    return (
      <figure className={`media ${className}`} style={style}>
        <img src={media.src} alt={media.alt} loading="lazy" decoding="async" />
      </figure>
    )
  if (media.type === 'video' && media.embed)
    return (
      <figure className={`media ${className}`} style={style}>
        <iframe src={media.embed} title={media.alt} loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
      </figure>
    )
  if (media.type === 'video' && media.src)
    return (
      <figure className={`media ${className}`} style={style}>
        <video src={media.src} poster={media.poster} controls playsInline preload="metadata" aria-label={media.alt} />
      </figure>
    )
  return (
    <figure className={`media is-placeholder ${className}`} style={style} role="img" aria-label={`Placeholder for ${media.alt}`}>
      <PlaceholderArt seed={seed} ratio={media.ratio} label={`${media.type === 'video' ? 'video' : 'image'} — ${media.alt}`} accent={accent} dark={dark} />
      {media.type === 'video' && (
        <span className="play" aria-hidden>
          <svg viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" fill="currentColor" />
          </svg>
        </span>
      )}
    </figure>
  )
}
