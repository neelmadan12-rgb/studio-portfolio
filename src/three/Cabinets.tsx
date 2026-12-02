import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { RoomObjectId } from '../data/categories'
import { useStudio } from '../state/store'
import { Hotspot, Interactive } from './Interactive'
import { FURNITURE, ROOM } from './layout'
import { mat } from './materials'
import { blockPrint, jaaliAlpha, printsTexture } from './textures'

function useJaaliWood(repeat: [number, number]) {
  return useMemo(() => {
    const a = jaaliAlpha(4).clone()
    a.wrapS = a.wrapT = THREE.RepeatWrapping
    a.repeat.set(...repeat)
    a.needsUpdate = true
    return new THREE.MeshStandardMaterial({ map: mat.wood('sheesham').map, alphaMap: a, alphaTest: 0.5, roughness: 0.6, side: THREE.DoubleSide })
  }, [repeat])
}

function BrassRing({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh material={mat.brass()} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.018, 0.018, 0.02, 16]} />
      </mesh>
      <mesh material={mat.brass()} position={[0, -0.035, 0.016]}>
        <torusGeometry args={[0.032, 0.0055, 10, 28]} />
      </mesh>
    </group>
  )
}

function BarPull({ position, w = 0.22 }: { position: [number, number, number]; w?: number }) {
  return (
    <group position={position}>
      <mesh material={mat.brass()} rotation-z={Math.PI / 2} position={[0, 0, 0.028]} castShadow>
        <cylinderGeometry args={[0.008, 0.008, w, 12]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} material={mat.brass()} rotation-x={Math.PI / 2} position={[(s * w) / 2.6, 0, 0.014]}>
          <cylinderGeometry args={[0.006, 0.006, 0.028, 8]} />
        </mesh>
      ))}
    </group>
  )
}

/* ─────────────────────────────────────────────────────────
   TALL JAALI CUPBOARD — 04 Art Direction & Photoshoots
   ───────────────────────────────────────────────────────── */
function CupboardDoor({ side, w, h }: { side: -1 | 1; w: number; h: number }) {
  const ref = useRef<THREE.Group>(null)
  const jaali = useJaaliWood([1.6, 2.6])
  useFrame((_, dt) => {
    const { hovered, active } = useStudio.getState()
    const target = active === 'cupboard' ? 1.95 : hovered === 'cupboard' ? 0.16 : 0
    if (ref.current) ref.current.rotation.y = THREE.MathUtils.damp(ref.current.rotation.y, -side * target, active === 'cupboard' ? 3 : 5, dt)
  })
  const dir = -side // left door (side -1) extends towards +x from its hinge
  const frame = mat.wood('sheesham')
  const lowerH = h * 0.38
  const t = 0.035
  return (
    <group ref={ref} position={[(side * (FURNITURE.cupboard.w - 0.02)) / 2, 0, 0]}>
      <group position={[(dir * w) / 2, 0, 0]}>
        {/* stiles and rails */}
        {[
          [(-w / 2 + 0.04) * 1, h / 2, 0.08, h],
          [(w / 2 - 0.04) * 1, h / 2, 0.08, h],
          [0, h - 0.04, w, 0.08],
          [0, 0.04, w, 0.08],
          [0, lowerH + 0.04, w, 0.08],
        ].map(([x, y, ww, hh], i) => (
          <mesh key={i} position={[x, y, 0]} material={frame} castShadow>
            <boxGeometry args={[ww, hh, t]} />
          </mesh>
        ))}
        {/* lower carved panel */}
        <mesh position={[0, (lowerH + 0.08) / 2, 0]} material={mat.carved('panel')} castShadow>
          <boxGeometry args={[w - 0.14, lowerH - 0.08, t * 0.7]} />
        </mesh>
        {/* upper jaali panel */}
        <mesh position={[0, (h + lowerH + 0.08) / 2, 0]} material={jaali} castShadow>
          <planeGeometry args={[w - 0.12, h - lowerH - 0.16]} />
        </mesh>
        <BrassRing position={[-(dir * w) / 2 + dir * 0.07, lowerH + 0.04, t / 2 + 0.005]} />
      </group>
    </group>
  )
}

function Cupboard() {
  const { x, w, h, d } = FURNITURE.cupboard
  const z = ROOM.z0 + d / 2
  const doorH = h - 0.27
  const inner = mat.ivory()
  const shell = mat.lacquer()
  const p = 0.03
  return (
    <group position={[x, 0, z]}>
      <Interactive id="cupboard">
        {/* plinth */}
        <mesh position={[0, 0.06, 0]} material={mat.wood('teak')} castShadow receiveShadow>
          <boxGeometry args={[w - 0.06, 0.12, d - 0.06]} />
        </mesh>
        {/* carcass panels (hollow so the interior shows when the doors open) */}
        <mesh position={[0, 0.12 + p / 2, 0]} material={shell} receiveShadow>
          <boxGeometry args={[w, p, d]} />
        </mesh>
        <mesh position={[0, h - 0.1, 0]} material={shell} castShadow>
          <boxGeometry args={[w, p, d]} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[(s * (w - p)) / 2, (h + 0.02) / 2, 0]} material={shell} castShadow receiveShadow>
            <boxGeometry args={[p, h - 0.2, d]} />
          </mesh>
        ))}
        <mesh position={[0, h / 2, -d / 2 + p / 2]} material={inner} receiveShadow>
          <boxGeometry args={[w, h - 0.2, p]} />
        </mesh>
        {/* carved cornice */}
        <mesh position={[0, h - 0.04, 0.01]} material={[mat.carved('band'), mat.carved('band'), mat.wood(), mat.wood(), mat.carved('band'), mat.carved('band')]} castShadow>
          <boxGeometry args={[w + 0.08, 0.09, d + 0.04]} />
        </mesh>
        {/* interior: shelf, folded textiles, hanging swatches on a brass rail, a camera */}
        <mesh position={[0, 0.85, 0]} material={inner} receiveShadow castShadow>
          <boxGeometry args={[w - 2 * p, 0.025, d - 0.06]} />
        </mesh>
        {['#a9472b', '#e9dfcb', '#33406b', '#c8963c', '#5e6b3a'].map((c, i) => (
          <mesh key={c} position={[-0.38, 0.88 + i * 0.045, -0.02]} rotation-y={(i % 2) * 0.06} castShadow>
            <boxGeometry args={[0.42, 0.04, 0.34]} />
            <meshStandardMaterial color={c} roughness={1} />
          </mesh>
        ))}
        <group position={[0.32, 0.93, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.2, 0.13, 0.11]} />
            <meshStandardMaterial color="#1f1d1b" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0, 0.09]} rotation-x={Math.PI / 2} material={mat.dark()}>
            <cylinderGeometry args={[0.045, 0.05, 0.09, 24]} />
          </mesh>
        </group>
        <mesh position={[0, 2.0, 0]} rotation-z={Math.PI / 2} material={mat.brass()}>
          <cylinderGeometry args={[0.01, 0.01, w - 0.08, 10]} />
        </mesh>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[-0.48 + i * 0.32, 1.62, 0.02 + (i % 2) * 0.05]} rotation-y={0.1 - i * 0.05} castShadow>
            <planeGeometry args={[0.26, 0.74]} />
            <meshStandardMaterial
              side={THREE.DoubleSide}
              map={blockPrint(10 + i, ['#a9472b', '#33406b', '#5e6b3a', '#c8963c'][i], ['#33406b', '#a9472b', '#c8963c', '#33406b'][i])}
              roughness={1}
            />
          </mesh>
        ))}
        {/* doors */}
        <group position={[0, 0.14, d / 2 + 0.02]}>
          <CupboardDoor side={-1} w={(w - 0.04) / 2} h={doorH} />
          <CupboardDoor side={1} w={(w - 0.04) / 2} h={doorH} />
        </group>
      </Interactive>
    </group>
  )
}

/* ─────────────────────────────────────────────────────────
   CARVED CREDENZA — three drawers of different sizes
   ───────────────────────────────────────────────────────── */
const C = FURNITURE.credenza
const CW = C.x1 - C.x0
const CX = (C.x0 + C.x1) / 2
const CZ = ROOM.z0 + C.d / 2
const COL_X = C.x0 + 0.06 + 0.9 - CX // drawer column centre, relative to credenza
const COL_W = 1.8

const DRAWERS: { id: RoomObjectId; y: number; h: number; seed: number }[] = [
  { id: 'plan-drawer', y: 0.81, h: 0.15, seed: 3 },
  { id: 'middle-drawer', y: 0.625, h: 0.2, seed: 8 },
  { id: 'deep-drawer', y: 0.382, h: 0.25, seed: 13 },
]

function Drawer({ id, y, h, seed }: (typeof DRAWERS)[number]) {
  const ref = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    const { hovered, active } = useStudio.getState()
    const target = active === id ? 0.44 : hovered === id ? 0.06 : 0
    if (ref.current) ref.current.position.z = THREE.MathUtils.damp(ref.current.position.z, target, active === id ? 3.2 : 7, dt)
  })
  const depth = 0.48
  const front = mat.carved('band')
  const contents = useMemo(() => printsTexture(seed), [seed])
  return (
    <group ref={ref}>
      <Interactive id={id}>
        <group position={[COL_X, y, C.d / 2]}>
          <mesh position={[0, 0, 0.0125]} material={[mat.wood(), mat.wood(), mat.wood(), mat.wood(), front, mat.wood()]} castShadow receiveShadow>
            <boxGeometry args={[COL_W - 0.02, h - 0.016, 0.025]} />
          </mesh>
          <BarPull position={[0, 0, 0.012]} w={id === 'plan-drawer' ? 0.34 : 0.22} />
          {/* tray */}
          <group position={[0, -h / 2 + 0.02, -depth / 2]}>
            <mesh material={mat.wood('pale')} receiveShadow>
              <boxGeometry args={[COL_W - 0.08, 0.012, depth]} />
            </mesh>
            {[-1, 1].map((s) => (
              <mesh key={s} position={[(s * (COL_W - 0.09)) / 2, h * 0.35, 0]} material={mat.wood('pale')}>
                <boxGeometry args={[0.012, h * 0.7, depth]} />
              </mesh>
            ))}
            <mesh position={[0, h * 0.35, -depth / 2]} material={mat.wood('pale')}>
              <boxGeometry args={[COL_W - 0.08, h * 0.7, 0.012]} />
            </mesh>
            <mesh position={[0, 0.008 + Math.min(h * 0.4, 0.06), 0]} rotation-x={-Math.PI / 2}>
              <planeGeometry args={[COL_W - 0.12, depth - 0.04]} />
              <meshStandardMaterial map={contents} roughness={0.9} />
            </mesh>
          </group>
        </group>
      </Interactive>
    </group>
  )
}

function Credenza() {
  const bodyY0 = C.legs
  const bodyH = C.h - 0.04 - bodyY0
  const dark = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2c2118', roughness: 1 }), [])
  return (
    <group position={[CX, 0, CZ]}>
      {/* tapered legs with brass shoes */}
      {[
        [-CW / 2 + 0.1, -C.d / 2 + 0.08],
        [CW / 2 - 0.1, -C.d / 2 + 0.08],
        [-CW / 2 + 0.1, C.d / 2 - 0.08],
        [CW / 2 - 0.1, C.d / 2 - 0.08],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, bodyY0 / 2, 0]} material={mat.wood()} castShadow>
            <cylinderGeometry args={[0.028, 0.018, bodyY0, 12]} />
          </mesh>
          <mesh position={[0, 0.01, 0]} material={mat.brass()}>
            <cylinderGeometry args={[0.024, 0.024, 0.02, 12]} />
          </mesh>
        </group>
      ))}
      {/* white body */}
      <mesh position={[0, bodyY0 + bodyH / 2, 0]} material={mat.lacquer()} castShadow receiveShadow>
        <boxGeometry args={[CW, bodyH, C.d]} />
      </mesh>
      {/* solid sheesham top */}
      <mesh position={[0, C.h - 0.02, 0.01]} material={[mat.carved('band'), mat.carved('band'), mat.wood(), mat.wood(), mat.carved('band'), mat.carved('band')]} castShadow receiveShadow>
        <boxGeometry args={[CW + 0.06, 0.04, C.d + 0.04]} />
      </mesh>
      {/* dark cavities behind each drawer front */}
      {DRAWERS.map((dr) => (
        <mesh key={dr.id} position={[COL_X, dr.y, C.d / 2 + 0.001]} material={dark}>
          <planeGeometry args={[COL_W - 0.03, dr.h - 0.02]} />
        </mesh>
      ))}
      {DRAWERS.map((dr) => (
        <Drawer key={dr.id} {...dr} />
      ))}
      {/* right-hand door: carved panel, brass knob (decorative) */}
      <group position={[COL_X + COL_W / 2 + 0.03 + 0.5, (bodyY0 + C.h - 0.04) / 2, C.d / 2 + 0.012]}>
        <mesh material={[mat.wood(), mat.wood(), mat.wood(), mat.wood(), mat.carved('panel'), mat.wood()]} castShadow>
          <boxGeometry args={[0.98, bodyH - 0.04, 0.024]} />
        </mesh>
        <mesh material={mat.brass()} position={[-0.42, 0, 0.022]}>
          <sphereGeometry args={[0.018, 14, 10]} />
        </mesh>
      </group>
      {/* on top: brass urli-style bowl, a ceramic vase with a stem, small frame leaning */}
      <group position={[CW / 2 - 0.35, C.h, -0.02]}>
        <mesh material={mat.ceramicCream()} position={[0, 0.14, 0]} castShadow>
          <latheGeometry args={[[0, 0, 0.07, 0, 0.1, 0.06, 0.1, 0.14, 0.05, 0.25, 0.035, 0.28, 0.04, 0.3].reduce<THREE.Vector2[]>((a, v, i, arr) => (i % 2 ? a : [...a, new THREE.Vector2(v, arr[i + 1] - 0.14)]), []), 24]} />
        </mesh>
        <mesh material={mat.stem()} position={[0.02, 0.5, 0]} rotation-z={-0.12}>
          <cylinderGeometry args={[0.004, 0.004, 0.42, 5]} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} material={mat.leaf()} position={[0.04 + i * 0.015, 0.55 + i * 0.08, 0]} rotation={[0.2, i, 0.8 - i * 0.6]}>
            <circleGeometry args={[0.05, 8]} />
          </mesh>
        ))}
      </group>
      <group position={[-CW / 2 + 0.45, C.h, -0.05]}>
        <mesh material={mat.brass()} position={[0, 0.04, 0]} castShadow>
          <sphereGeometry args={[0.16, 28, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2.6]} />
        </mesh>
        <mesh position={[0, 0.075, 0]} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[0.15, 28]} />
          <meshStandardMaterial color="#6f8a8a" roughness={0.1} metalness={0.2} />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh key={i} position={[Math.cos(i * 1.3) * 0.08, 0.08, Math.sin(i * 1.3) * 0.07]}>
            <sphereGeometry args={[0.018, 8, 6]} />
            <meshStandardMaterial color={i % 2 ? '#e88a1a' : '#f0b02b'} roughness={0.8} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

export function Cabinets() {
  return (
    <group>
      <Cupboard />
      <Credenza />
      {DRAWERS.map((d) => (
        <Hotspot key={d.id} id={d.id} />
      ))}
      <Hotspot id="cupboard" />
    </group>
  )
}
