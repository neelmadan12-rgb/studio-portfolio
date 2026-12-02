import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useStudio } from '../state/store'
import { Interactive } from './Interactive'
import { FURNITURE } from './layout'
import { mat } from './materials'
import { blockPrint, laptopScreen, photoPlaceholder, sketchPage } from './textures'

const T = FURNITURE.table

/** Apron with a cusped-arch lower edge, UVs normalised so the carved texture fits exactly */
function apronGeometry(len: number, h: number, depth: number) {
  const s = new THREE.Shape()
  s.moveTo(-len / 2, 0)
  s.lineTo(len / 2, 0)
  s.lineTo(len / 2, -h)
  const n = Math.max(3, Math.round(len / 0.32))
  const seg = len / n
  for (let i = n - 1; i >= 0; i--) {
    const xr = -len / 2 + (i + 1) * seg
    const xl = -len / 2 + i * seg
    const mid = (xl + xr) / 2
    const lift = h * 0.38
    // two small lobes then the pointed crown: a simplified cusped arch
    s.lineTo(xr - seg * 0.06, -h)
    s.quadraticCurveTo(xr - seg * 0.12, -h + lift * 0.55, xr - seg * 0.26, -h + lift * 0.6)
    s.quadraticCurveTo(mid + seg * 0.06, -h + lift * 0.7, mid, -h + lift)
    s.quadraticCurveTo(mid - seg * 0.06, -h + lift * 0.7, xl + seg * 0.26, -h + lift * 0.6)
    s.quadraticCurveTo(xl + seg * 0.12, -h + lift * 0.55, xl + seg * 0.06, -h)
    s.lineTo(xl, -h)
  }
  s.lineTo(-len / 2, 0)
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 6 })
  const pos = g.attributes.position
  const uv = g.attributes.uv
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + len / 2) / len, (pos.getY(i) + h) / h)
  uv.needsUpdate = true
  g.computeVertexNormals()
  return g
}

/** Hand-turned, bead-and-vase leg profile */
function legGeometry(h: number) {
  const p: [number, number][] = [
    [0, 0], [0.05, 0], [0.062, 0.02], [0.055, 0.05], [0.036, 0.075], [0.04, 0.1], [0.05, 0.12], [0.04, 0.14],
    [0.032, 0.17], [0.05, 0.24], [0.058, 0.3], [0.05, 0.36], [0.034, 0.4], [0.046, 0.42], [0.034, 0.44],
    [0.03, 0.47], [0.042, 0.5], [0.03, 0.53], [0.028, 0.55], [0.036, 0.57], [0.03, 0.59],
  ]
  const pts = p.map(([r, y]) => new THREE.Vector2(r, (y / 0.59) * h))
  return new THREE.LatheGeometry(pts, 24)
}

function Laptop() {
  const screen = useRef<THREE.MeshStandardMaterial>(null)
  useFrame((_, dt) => {
    const on = useStudio.getState().hovered === 'laptop' ? 1.25 : 0.85
    if (screen.current) screen.current.emissiveIntensity = THREE.MathUtils.damp(screen.current.emissiveIntensity, on, 6, dt)
  })
  const tex = laptopScreen()
  return (
    <Interactive id="laptop">
      <group position={[0.42, T.h + 0.005, -0.72]} rotation-y={-0.42}>
        <mesh castShadow position={[0, 0.008, 0]}>
          <boxGeometry args={[0.36, 0.016, 0.25]} />
          <meshStandardMaterial color="#cfcac2" metalness={0.6} roughness={0.35} />
        </mesh>
        <group position={[0, 0.016, -0.125]} rotation-x={-0.22}>
          <mesh castShadow position={[0, 0.12, 0]}>
            <boxGeometry args={[0.36, 0.24, 0.01]} />
            <meshStandardMaterial color="#cfcac2" metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.122, 0.0055]}>
            <planeGeometry args={[0.33, 0.21]} />
            <meshStandardMaterial ref={screen} map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.85} roughness={0.3} />
          </mesh>
        </group>
        {/* a hit area that is easier to aim at */}
        <mesh position={[0, 0.14, -0.05]} visible={false}>
          <boxGeometry args={[0.45, 0.32, 0.35]} />
        </mesh>
      </group>
    </Interactive>
  )
}

function Sketchbook() {
  const g = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    const h = useStudio.getState().hovered === 'sketchbook' ? 0.025 : 0
    if (g.current) g.current.position.y = THREE.MathUtils.damp(g.current.position.y, T.h + 0.01 + h, 8, dt)
  })
  return (
    <Interactive id="sketchbook">
      <group ref={g} position={[-0.78, T.h + 0.01, -0.38]} rotation-y={0.18}>
        <mesh castShadow position={[0, 0.006, 0]} material={mat.wood('teak')}>
          <boxGeometry args={[0.46, 0.012, 0.31]} />
        </mesh>
        <mesh position={[0, 0.0135, 0]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[0.44, 0.29]} />
          <meshStandardMaterial map={sketchPage()} roughness={0.95} />
        </mesh>
        {/* pencil */}
        <mesh castShadow position={[0.12, 0.02, 0.1]} rotation={[0, 0.6, Math.PI / 2]}>
          <cylinderGeometry args={[0.004, 0.004, 0.17, 6]} />
          <meshStandardMaterial color="#c8963c" roughness={0.6} />
        </mesh>
      </group>
    </Interactive>
  )
}

function TableObjects() {
  const photos = useMemo(
    () =>
      [
        [0.02, -0.18, 0.4, 1],
        [0.14, -0.26, -0.3, 2],
        [-0.12, -0.3, 0.12, 3],
      ] as const,
    [],
  )
  return (
    <group>
      {/* loose photographs */}
      {photos.map(([x, z, r, s]) => (
        <mesh key={s} position={[x, T.h + 0.004 + s * 0.0008, z]} rotation={[-Math.PI / 2, 0, r]} castShadow>
          <planeGeometry args={[0.11, 0.14]} />
          <meshStandardMaterial map={photoPlaceholder(s, 'PHOTO', 200, 250)} roughness={0.5} />
        </mesh>
      ))}
      {/* block-print textile swatches, fanned */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[-0.22 + i * 0.05, T.h + 0.003 + i * 0.001, -0.92]} rotation={[-Math.PI / 2, 0, -0.25 + i * 0.22]} receiveShadow>
          <planeGeometry args={[0.2, 0.2]} />
          <meshStandardMaterial
            map={blockPrint(i + 1, ['#a9472b', '#33406b', '#5e6b3a'][i], ['#33406b', '#c8963c', '#a9472b'][i], ['#f2e9d6', '#e9e2d3', '#efe4cf'][i])}
            roughness={1}
          />
        </mesh>
      ))}
      {/* filter coffee: steel tumbler in a dabara */}
      <group position={[0.98, T.h, -0.28]}>
        <mesh castShadow material={mat.steel()} position={[0, 0.022, 0]}>
          <cylinderGeometry args={[0.06, 0.045, 0.045, 28, 1, true]} />
        </mesh>
        <mesh material={mat.steel()} position={[0, 0.002, 0]}>
          <cylinderGeometry args={[0.045, 0.045, 0.004, 28]} />
        </mesh>
        <mesh castShadow material={mat.steel()} position={[0.005, 0.07, 0]}>
          <cylinderGeometry args={[0.03, 0.024, 0.1, 24]} />
        </mesh>
        <mesh position={[0.005, 0.119, 0]}>
          <cylinderGeometry args={[0.028, 0.028, 0.002, 20]} />
          <meshStandardMaterial color="#8a5a35" roughness={0.3} />
        </mesh>
      </group>
      {/* brass pen pot */}
      <group position={[-1.08, T.h, -0.9]}>
        <mesh castShadow material={mat.brass()} position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.035, 0.03, 0.1, 20]} />
        </mesh>
        {[
          ['#1c1a16', 0.2, 0],
          ['#a9472b', -0.15, 0.4],
          ['#33406b', 0.1, 1.9],
          ['#c8963c', -0.05, 3.5],
        ].map(([c, tilt, rot], i) => (
          <mesh key={i} castShadow position={[Math.cos(rot as number) * 0.012, 0.13, Math.sin(rot as number) * 0.012]} rotation={[tilt as number, rot as number, 0]}>
            <cylinderGeometry args={[0.004, 0.004, 0.16, 6]} />
            <meshStandardMaterial color={c as string} />
          </mesh>
        ))}
      </group>
      {/* stack of design references */}
      <group position={[-0.25, T.h, -0.55]} rotation-y={0.3}>
        {[
          ['#e9dfcb', 0.3, 0.22, 0.03],
          ['#33406b', 0.27, 0.2, 0.025],
          ['#a9472b', 0.24, 0.18, 0.02],
        ].reduce<{ y: number; els: React.ReactNode[] }>(
          (acc, [c, w, d, h], i) => {
            acc.els.push(
              <mesh key={i} castShadow receiveShadow position={[i * 0.01, acc.y + (h as number) / 2, i * 0.008]} rotation-y={i * 0.08}>
                <boxGeometry args={[w as number, h as number, d as number]} />
                <meshStandardMaterial color={c as string} roughness={0.8} />
              </mesh>,
            )
            acc.y += h as number
            return acc
          },
          { y: 0, els: [] },
        ).els}
      </group>
      {/* brass dome lamp */}
      <group position={[0.95, T.h, -0.95]}>
        <mesh castShadow material={mat.brass()} position={[0, 0.01, 0]}>
          <cylinderGeometry args={[0.07, 0.08, 0.02, 24]} />
        </mesh>
        <mesh castShadow material={mat.brass()} position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.38, 8]} />
        </mesh>
        <mesh castShadow material={mat.brass()} position={[0, 0.4, 0]} rotation-x={Math.PI}>
          <sphereGeometry args={[0.12, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        <mesh position={[0, 0.37, 0]}>
          <sphereGeometry args={[0.03, 12, 12]} />
          <meshBasicMaterial color="#ffe7b0" toneMapped={false} />
        </mesh>
        <pointLight position={[0, 0.3, 0]} color="#ffcf8a" intensity={0.6} distance={2.2} decay={2} />
      </group>
    </group>
  )
}

export function Worktable() {
  const legH = T.h - 0.06
  const leg = useMemo(() => legGeometry(legH), [legH])
  const apronLong = useMemo(() => apronGeometry(T.w - 0.24, 0.17, 0.03), [])
  const apronShort = useMemo(() => apronGeometry(T.d - 0.24, 0.17, 0.03), [])
  const legPos: [number, number][] = [
    [-T.w / 2 + 0.12, -T.d / 2 + 0.12],
    [T.w / 2 - 0.12, -T.d / 2 + 0.12],
    [-T.w / 2 + 0.12, T.d / 2 - 0.12],
    [T.w / 2 - 0.12, T.d / 2 - 0.12],
  ]
  const band = mat.carved('band')
  const wood = mat.wood('sheesham')
  return (
    <group position={[T.x, 0, T.z]}>
      {/* top: plain wood surfaces, carved edge band */}
      <mesh position={[0, T.h - 0.03, 0]} castShadow receiveShadow material={[band, band, wood, wood, band, band]}>
        <boxGeometry args={[T.w, 0.06, T.d]} />
      </mesh>
      {/* aprons with cusped arches and nakashi vine carving */}
      <mesh geometry={apronLong} material={mat.carved('apron')} position={[0, T.h - 0.06, T.d / 2 - 0.12]} castShadow />
      <mesh geometry={apronLong} material={mat.carved('apron')} position={[0, T.h - 0.06, -T.d / 2 + 0.09]} rotation-y={Math.PI} castShadow />
      <mesh geometry={apronShort} material={mat.carved('apron')} position={[T.w / 2 - 0.12, T.h - 0.06, 0]} rotation-y={Math.PI / 2} castShadow />
      <mesh geometry={apronShort} material={mat.carved('apron')} position={[-T.w / 2 + 0.09, T.h - 0.06, 0]} rotation-y={-Math.PI / 2} castShadow />
      {legPos.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh geometry={leg} material={band} castShadow receiveShadow />
          {/* square carved block where the leg meets the apron */}
          <mesh position={[0, T.h - 0.15, 0]} castShadow material={mat.carved('panel')}>
            <boxGeometry args={[0.1, 0.18, 0.1]} />
          </mesh>
          {/* brass foot cap */}
          <mesh position={[0, 0.006, 0]} material={mat.brass()}>
            <cylinderGeometry args={[0.052, 0.056, 0.012, 20]} />
          </mesh>
        </group>
      ))}
      {/* low stretcher with a carved band */}
      <mesh position={[0, 0.16, 0]} castShadow material={band}>
        <boxGeometry args={[T.w - 0.24, 0.05, 0.04]} />
      </mesh>
      <group position={[0.2, 0, 0.55]}>
        <TableObjects />
        <Laptop />
        <Sketchbook />
      </group>
    </group>
  )
}
