import { useMemo } from 'react'
import * as THREE from 'three'
import { FURNITURE, ROOM } from './layout'
import { mat } from './materials'
import { jaaliAlpha } from './textures'

/** Arch path helper: a rectangle with a semicircular top */
function archPath(p: THREE.Path, x0: number, x1: number, y0: number, spring: number) {
  const r = (x1 - x0) / 2
  p.moveTo(x0, y0)
  p.lineTo(x1, y0)
  p.lineTo(x1, spring)
  p.absarc(x0 + r, spring, r, 0, Math.PI, false)
  p.lineTo(x0, y0)
}

function gardenTexture() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const g = c.getContext('2d')!
  const grd = g.createLinearGradient(0, 0, 0, 256)
  grd.addColorStop(0, '#fff8e6')
  grd.addColorStop(0.55, '#f1ecc8')
  grd.addColorStop(1, '#b9c68f')
  g.fillStyle = grd
  g.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(${90 + i},${120 + i},${70},${0.12 + (i % 5) * 0.03})`
    g.beginPath()
    g.ellipse(Math.random() * 256, 130 + Math.random() * 140, 20 + Math.random() * 40, 10 + Math.random() * 20, Math.random(), 0, Math.PI * 2)
    g.fill()
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

export function Room() {
  const { alcove, window: win } = FURNITURE

  const backWall = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(ROOM.x0 - 0.3, 0)
    s.lineTo(ROOM.x1, 0)
    s.lineTo(ROOM.x1, ROOM.h)
    s.lineTo(ROOM.x0 - 0.3, ROOM.h)
    s.lineTo(ROOM.x0 - 0.3, 0)
    const hole = new THREE.Path()
    archPath(hole, alcove.x - alcove.w / 2, alcove.x + alcove.w / 2, 0.01, alcove.spring)
    s.holes.push(hole)
    return new THREE.ExtrudeGeometry(s, { depth: alcove.depth, bevelEnabled: false, curveSegments: 48 })
  }, [alcove])

  const leftWall = useMemo(() => {
    // drawn in (z, y); rotated into place below
    const s = new THREE.Shape()
    const z0 = ROOM.z0 - alcove.depth
    s.moveTo(z0, 0)
    s.lineTo(ROOM.z1, 0)
    s.lineTo(ROOM.z1, ROOM.h)
    s.lineTo(z0, ROOM.h)
    s.lineTo(z0, 0)
    const hole = new THREE.Path()
    archPath(hole, win.z - win.w / 2, win.z + win.w / 2, win.y0, win.spring)
    s.holes.push(hole)
    return new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false, curveSegments: 48 })
  }, [alcove.depth, win])

  const jaaliMat = useMemo(() => {
    const a = jaaliAlpha(5).clone()
    a.wrapS = a.wrapT = THREE.RepeatWrapping
    a.repeat.set(1.6, 2.4)
    a.needsUpdate = true
    return new THREE.MeshStandardMaterial({ color: '#efe7da', alphaMap: a, alphaTest: 0.5, roughness: 0.7, side: THREE.DoubleSide })
  }, [])

  const garden = useMemo(() => gardenTexture(), [])
  const winH = win.spring + win.w / 2 - win.y0

  return (
    <group>
      {/* Floor slab — a cut-away diorama edge */}
      <mesh position={[0, -0.08, (ROOM.z0 - alcove.depth + ROOM.z1) / 2]} receiveShadow>
        <boxGeometry args={[ROOM.w + 0.3, 0.16, ROOM.d + alcove.depth]} />
        <meshStandardMaterial color="#d9cbb5" roughness={0.9} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.001, (ROOM.z0 - alcove.depth + ROOM.z1) / 2]} receiveShadow material={mat.floor()}>
        <planeGeometry args={[ROOM.w, ROOM.d + alcove.depth]} />
      </mesh>

      {/* Back wall with the shelving arch */}
      <mesh geometry={backWall} position={[0, 0, ROOM.z0 - alcove.depth]} material={mat.plaster()} castShadow receiveShadow />
      {/* Alcove back — washed in a warm ochre lime */}
      <mesh position={[alcove.x, 2, ROOM.z0 - alcove.depth + 0.005]} material={mat.plasterWarm()} receiveShadow>
        <planeGeometry args={[alcove.w + 0.1, 4]} />
      </mesh>

      {/* Left wall with the arched jaali window */}
      <mesh geometry={leftWall} rotation-y={-Math.PI / 2} position={[ROOM.x0, 0, 0]} material={mat.plaster()} castShadow receiveShadow />
      <mesh position={[ROOM.x0 - 0.15, win.y0 + winH / 2, win.z]} rotation-y={Math.PI / 2} material={jaaliMat} castShadow>
        <planeGeometry args={[win.w, winH]} />
      </mesh>
      {/* sill */}
      <mesh position={[ROOM.x0 + 0.02, win.y0 - 0.02, win.z]} castShadow receiveShadow material={mat.wood('teak')}>
        <boxGeometry args={[0.38, 0.05, win.w + 0.2]} />
      </mesh>
      {/* Garden glow beyond the window */}
      <mesh position={[ROOM.x0 - 1.4, 2, win.z]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[6, 5]} />
        <meshBasicMaterial map={garden} toneMapped={false} />
      </mesh>

      {/* Skirting in pale teak */}
      <mesh position={[0, 0.05, ROOM.z0 + 0.01]} material={mat.wood('pale')} receiveShadow>
        <boxGeometry args={[ROOM.w, 0.1, 0.02]} />
      </mesh>
      <mesh position={[ROOM.x0 + 0.01, 0.05, (ROOM.z0 + ROOM.z1) / 2]} material={mat.wood('pale')} receiveShadow>
        <boxGeometry args={[0.02, 0.1, ROOM.d]} />
      </mesh>

      {/* A thin brass inlay line running round the walls at dado height */}
      <mesh position={[(ROOM.x0 + alcove.x - alcove.w / 2) / 2, 1.05, ROOM.z0 + 0.004]} material={mat.brass()}>
        <boxGeometry args={[alcove.x - alcove.w / 2 - ROOM.x0, 0.012, 0.006]} />
      </mesh>
      <mesh position={[(alcove.x + alcove.w / 2 + ROOM.x1) / 2, 1.05, ROOM.z0 + 0.004]} material={mat.brass()}>
        <boxGeometry args={[ROOM.x1 - alcove.x - alcove.w / 2, 0.012, 0.006]} />
      </mesh>
    </group>
  )
}
