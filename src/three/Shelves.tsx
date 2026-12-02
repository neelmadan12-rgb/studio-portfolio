import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useStudio } from '../state/store'
import { Hotspot, Interactive } from './Interactive'
import { FURNITURE, ROOM } from './layout'
import { mat } from './materials'
import { bookSpine, miniatureBotanical } from './textures'
import { HeartVine } from './Plants'

const A = FURNITURE.alcove
const ZB = ROOM.z0 - A.depth // alcove back
const SHELF_D = A.depth - 0.02
const SZ = ZB + SHELF_D / 2 + 0.01
const SHELVES = [1.0, 1.55, 2.1]

function lathe(points: number[], seg = 24) {
  const v: THREE.Vector2[] = []
  for (let i = 0; i < points.length; i += 2) v.push(new THREE.Vector2(points[i], points[i + 1]))
  return new THREE.LatheGeometry(v, seg)
}

function Books({ x, y, n, seed, lean = false }: { x: number; y: number; n: number; seed: number; lean?: boolean }) {
  const books = useMemo(() => {
    let cx = 0
    return Array.from({ length: n }, (_, i) => {
      const r = Math.sin(seed * 31 + i * 7.1) * 0.5 + 0.5
      const w = 0.03 + r * 0.03
      const h = 0.22 + ((i * 37 + seed) % 7) * 0.018
      const b = { x: cx + w / 2, w, h, d: 0.17 + r * 0.05, s: seed * 10 + i }
      cx += w + 0.003
      return b
    })
  }, [n, seed])
  return (
    <group position={[x, y, SZ + 0.02]}>
      {books.map((b, i) => (
        <mesh
          key={i}
          castShadow
          receiveShadow
          position={[b.x, b.h / 2, 0]}
          rotation-z={lean && i === books.length - 1 ? -0.22 : 0}
          material={[
            new THREE.MeshStandardMaterial({ color: '#efe6d2' }),
            new THREE.MeshStandardMaterial({ color: '#efe6d2' }),
            new THREE.MeshStandardMaterial({ color: '#efe6d2' }),
            new THREE.MeshStandardMaterial({ color: '#efe6d2' }),
            new THREE.MeshStandardMaterial({ map: bookSpine(b.s), roughness: 0.8 }),
            new THREE.MeshStandardMaterial({ color: '#efe6d2' }),
          ]}
        >
          <boxGeometry args={[b.w, b.h, b.d]} />
        </mesh>
      ))}
    </group>
  )
}

/** A generic vintage cine camera (no particular make) — opens Films & Motion */
function CineCamera() {
  const ref = useRef<THREE.Group>(null)
  useFrame((state, dt) => {
    const { hovered, active } = useStudio.getState()
    const on = active === 'cine-camera' ? 1 : hovered === 'cine-camera' ? 0.5 : 0
    const g = ref.current
    if (!g) return
    g.position.y = THREE.MathUtils.damp(g.position.y, SHELVES[1] + 0.025 + on * 0.05, 6, dt)
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, 0.5 + on * 0.25 + (on ? Math.sin(state.clock.elapsedTime * 2) * 0.03 : 0), 5, dt)
  })
  const body = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2a2622', roughness: 0.5, metalness: 0.2 }), [])
  return (
    <Interactive id="cine-camera">
      <group ref={ref} position={[2.2, SHELVES[1] + 0.025, SZ + 0.04]} rotation-y={0.5}>
        <mesh castShadow material={body} position={[0, 0.11, 0]}>
          <boxGeometry args={[0.12, 0.22, 0.2]} />
        </mesh>
        <mesh castShadow material={mat.steel()} position={[0.061, 0.11, 0]}>
          <boxGeometry args={[0.004, 0.18, 0.16]} />
        </mesh>
        {/* lens turret */}
        <mesh material={mat.steel()} position={[0, 0.1, 0.105]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.055, 0.055, 0.012, 24]} />
        </mesh>
        {[
          [0, 0.13, 0.08],
          [-0.03, 0.07, 0.05],
          [0.03, 0.07, 0.06],
        ].map(([x, y, l], i) => (
          <mesh key={i} castShadow material={i ? mat.dark() : mat.steel()} position={[x, y, 0.11 + l / 2]} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[i ? 0.016 : 0.022, i ? 0.018 : 0.024, l, 18]} />
          </mesh>
        ))}
        {/* winding crank and top handle */}
        <mesh material={mat.brass()} position={[0.07, 0.12, -0.03]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.018, 0.018, 0.02, 16]} />
        </mesh>
        <mesh material={body} position={[0, 0.25, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.06, 0.008, 8, 20, Math.PI]} />
        </mesh>
        <mesh position={[0, 0.15, 0.2]} visible={false}>
          <boxGeometry args={[0.3, 0.35, 0.5]} />
        </mesh>
      </group>
      {/* film tins next to it */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} castShadow material={i === 1 ? mat.brassDark() : mat.steel()} position={[2.55, SHELVES[1] + 0.03 + i * 0.022, SZ + 0.02]} rotation-y={i * 0.4}>
          <cylinderGeometry args={[0.1, 0.1, 0.02, 32]} />
        </mesh>
      ))}
    </Interactive>
  )
}

export function Shelves() {
  const x0 = A.x - A.w / 2
  const plinthH = 0.5
  return (
    <group>
      {/* low white plinth inside the arch with two carved drawers */}
      <mesh position={[A.x, plinthH / 2, ZB + 0.3]} material={mat.lacquer()} castShadow receiveShadow>
        <boxGeometry args={[A.w, plinthH, 0.6]} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[A.x + s * (A.w / 4), 0.28, ZB + 0.605]}>
          <mesh material={[mat.wood(), mat.wood(), mat.wood(), mat.wood(), mat.carved('band'), mat.wood()]} castShadow>
            <boxGeometry args={[A.w / 2 - 0.06, 0.3, 0.02]} />
          </mesh>
          <mesh material={mat.brass()} position={[0, 0.06, 0.02]}>
            <sphereGeometry args={[0.016, 12, 8]} />
          </mesh>
        </group>
      ))}
      <mesh position={[A.x, plinthH + 0.015, ZB + 0.3]} material={mat.wood()} castShadow receiveShadow>
        <boxGeometry args={[A.w, 0.03, 0.62]} />
      </mesh>
      {/* floating teak shelves */}
      {SHELVES.map((y) => (
        <mesh key={y} position={[A.x, y, SZ]} material={mat.wood('teak')} castShadow receiveShadow>
          <boxGeometry args={[A.w, 0.04, SHELF_D]} />
        </mesh>
      ))}

      {/* shelf 1: books, brass lota, terracotta pot */}
      <Books x={x0 + 0.12} y={SHELVES[0] + 0.02} n={11} seed={2} lean />
      <mesh geometry={lathe([0, 0, 0.05, 0, 0.085, 0.05, 0.09, 0.1, 0.06, 0.16, 0.035, 0.19, 0.045, 0.23, 0.05, 0.24])} material={mat.brass()} position={[x0 + 1.05, SHELVES[0] + 0.02, SZ]} castShadow />
      <mesh geometry={lathe([0, 0, 0.06, 0, 0.08, 0.04, 0.085, 0.09, 0.07, 0.13, 0.072, 0.14])} material={mat.terracotta()} position={[x0 + 1.4, SHELVES[0] + 0.02, SZ]} castShadow />
      <Books x={x0 + 1.75} y={SHELVES[0] + 0.02} n={7} seed={5} />

      {/* shelf 2: cine camera (interactive), film tins, a small miniature in a frame */}
      <CineCamera />
      <group position={[x0 + 0.35, SHELVES[1] + 0.02, ZB + 0.12]} rotation-x={-0.12}>
        <mesh material={mat.carved('frame')} position={[0, 0.17, 0]} castShadow>
          <boxGeometry args={[0.28, 0.34, 0.02]} />
        </mesh>
        <mesh position={[0, 0.17, 0.011]}>
          <planeGeometry args={[0.2, 0.26]} />
          <meshStandardMaterial map={miniatureBotanical(3)} roughness={0.9} />
        </mesh>
      </group>
      <mesh geometry={lathe([0, 0, 0.045, 0, 0.07, 0.06, 0.06, 0.12, 0.03, 0.16, 0.035, 0.2])} material={mat.ceramicIndigo()} position={[x0 + 0.62, SHELVES[1] + 0.02, SZ + 0.03]} castShadow />

      {/* shelf 3: three handmade vessels, trailing money plant */}
      {[
        [x0 + 0.4, mat.ceramicCream(), [0, 0, 0.05, 0, 0.09, 0.08, 0.07, 0.17, 0.03, 0.22, 0.04, 0.26]],
        [x0 + 0.62, mat.ceramicOchre(), [0, 0, 0.04, 0, 0.065, 0.05, 0.05, 0.12, 0.025, 0.14, 0.03, 0.16]],
        [x0 + 0.8, mat.terracotta(), [0, 0, 0.05, 0, 0.07, 0.07, 0.04, 0.13, 0.04, 0.3, 0.05, 0.31]],
      ].map(([x, m, pts], i) => (
        <mesh key={i} geometry={lathe(pts as number[])} material={m as THREE.Material} position={[x as number, SHELVES[2] + 0.02, SZ]} castShadow />
      ))}
      <Books x={x0 + 1.25} y={SHELVES[2] + 0.02} n={9} seed={9} />
      <group position={[x0 + 2.25, SHELVES[2] + 0.02, SZ + 0.04]}>
        <mesh geometry={lathe([0, 0, 0.07, 0, 0.09, 0.08, 0.1, 0.13, 0.11, 0.14])} material={mat.terracotta()} castShadow />
        <HeartVine length={1.05} seed={4} />
      </group>

      {/* a carved frame leaning on the plinth top */}
      <group position={[x0 + 2.0, plinthH + 0.03, ZB + 0.18]} rotation-x={-0.14}>
        <mesh material={mat.carved('frame')} position={[0, 0.28, 0]} castShadow>
          <boxGeometry args={[0.42, 0.56, 0.025]} />
        </mesh>
        <mesh position={[0, 0.28, 0.014]}>
          <planeGeometry args={[0.31, 0.44]} />
          <meshStandardMaterial map={miniatureBotanical(6)} roughness={0.9} />
        </mesh>
      </group>
      <Books x={x0 + 0.2} y={plinthH + 0.03} n={5} seed={14} />
      <Hotspot id="cine-camera" />
    </group>
  )
}
