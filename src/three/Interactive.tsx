import { Html } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import type { RoomObjectId } from '../data/categories'
import { objectLabel, objectRoute } from './routes'
import { useStudio } from '../state/store'
import { OBJECTS } from './layout'

/** Wraps any group of meshes so it can be hovered and clicked like a button. */
export function Interactive({ id, children }: { id: RoomObjectId; children: ReactNode }) {
  const navigate = useNavigate()
  const setHovered = useStudio((s) => s.setHovered)
  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    if (useStudio.getState().active) return
    setHovered(id)
    document.body.style.cursor = 'pointer'
  }
  const out = () => {
    if (useStudio.getState().hovered === id) setHovered(null)
    document.body.style.cursor = ''
  }
  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    document.body.style.cursor = ''
    navigate(objectRoute(id))
  }
  return (
    <group onPointerOver={over} onPointerOut={out} onClick={click}>
      {children}
    </group>
  )
}

/** Numbered brass marker floating on each interactive object — also the keyboard / touch entry point. */
export function Hotspot({ id }: { id: RoomObjectId }) {
  const navigate = useNavigate()
  const hovered = useStudio((s) => s.hovered === id)
  const active = useStudio((s) => s.active)
  const entered = useStudio((s) => s.entered)
  const setHovered = useStudio((s) => s.setHovered)
  const { num, title, action } = objectLabel(id)
  if (active || !entered) return null
  return (
    <Html position={OBJECTS[id].hotspot} center zIndexRange={[20, 10]} className="hotspot-wrap">
      <button
        className={`hotspot ${hovered ? 'is-hovered' : ''} ${num === '—' ? 'is-extra' : ''}`}
        onMouseEnter={() => setHovered(id)}
        onMouseLeave={() => setHovered(null)}
        onFocus={() => setHovered(id)}
        onBlur={() => setHovered(null)}
        onClick={() => navigate(objectRoute(id))}
        aria-label={`${action}: ${title}`}
      >
        <span className="hotspot-dot">{num === '—' ? (id === 'laptop' ? '@' : 'i') : num}</span>
        <span className="hotspot-label">
          <strong>{title}</strong>
          <em>{action} →</em>
        </span>
      </button>
    </Html>
  )
}
