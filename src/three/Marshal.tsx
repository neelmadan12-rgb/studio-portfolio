/**
 * MARSHAL — the studio's host.
 * A stylised golden retriever built from simple rounded forms and rigged with a handful of joints,
 * so he can sit, lie down, walk, look at the visitor, and follow what they hover.
 * His lines live in src/data/marshal.ts and src/data/categories.ts.
 */
import { Html } from '@react-three/drei'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { categoryForObject, type RoomObjectId } from '../data/categories'
import { marshalLines, pick } from '../data/marshal'
import { useStudio } from '../state/store'
import { FURNITURE, MARSHAL_SPOTS, OBJECTS } from './layout'

type Pose = 'stand' | 'sit' | 'lie' | 'bow'
interface Params {
  hipY: number
  pitch: number
  front: number
  frontScale: number
  hind: number
  hindScale: number
  neck: number
  headDrop: number
  ear: number
  tailLift: number
}
const POSES: Record<Pose, Params> = {
  stand: { hipY: 0.44, pitch: 0, front: 0, frontScale: 1, hind: 0, hindScale: 1, neck: 0, headDrop: 0, ear: 0.1, tailLift: 0.75 },
  sit: { hipY: 0.2, pitch: -0.62, front: 0, frontScale: 1.3, hind: -1.35, hindScale: 0.62, neck: 0.45, headDrop: 0, ear: 0.05, tailLift: -0.9 },
  // play bow: chest down, tail up, ready to go
  bow: { hipY: 0.42, pitch: 0.42, front: -1.25, frontScale: 0.9, hind: 0, hindScale: 1, neck: -0.2, headDrop: -0.5, ear: 0.3, tailLift: 1.1 },
  lie: { hipY: 0.19, pitch: 0.02, front: -1.45, frontScale: 0.95, hind: -1.45, hindScale: 0.6, neck: 0.55, headDrop: 0.55, ear: -0.1, tailLift: -0.2 },
}

const FUR = '#d49b52'
const FUR_LIGHT = '#efcb8f'
const FUR_DARK = '#b97d3c'

function useFur(color: string) {
  return useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.82,
        sheen: 1,
        sheenColor: new THREE.Color('#ffe2b0'),
        sheenRoughness: 0.45,
      }),
    [color],
  )
}

function dist2(a: THREE.Vector3, x: number, z: number) {
  return Math.hypot(a.x - x, a.z - z)
}

/** Route around the worktable instead of walking through it */
function planPath(from: THREE.Vector3, to: [number, number]): [number, number][] {
  const T = FURNITURE.table
  const pad = 0.55
  const minX = T.x - T.w / 2 - pad
  const maxX = T.x + T.w / 2 + pad
  const minZ = T.z - T.d / 2 - pad
  const maxZ = T.z + T.d / 2 + pad
  const crosses = (from.z > maxZ - 0.2 && to[1] < minZ + 0.2) || (from.z < minZ + 0.2 && to[1] > maxZ - 0.2)
  const midX = (from.x + to[0]) / 2
  if (crosses && midX > minX && midX < maxX) {
    const side = Math.abs(midX - minX) < Math.abs(midX - maxX) ? minX : maxX
    return from.z > to[1]
      ? [
          [side, maxZ],
          [side, minZ],
          to,
        ]
      : [
          [side, minZ],
          [side, maxZ],
          to,
        ]
  }
  return [to]
}

function Bubble() {
  const line = useStudio((s) => s.line)
  const clearLine = useStudio((s) => s.clearLine)
  const covered = useStudio((s) => s.covered)
  const [shown, setShown] = useState('')
  const reduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  useEffect(() => {
    if (!line) return
    let i = 0
    let typing: number | undefined
    if (reduced) setShown(line.text)
    else {
      setShown('')
      typing = window.setInterval(() => {
        i += 1
        setShown(line.text.slice(0, i))
        if (i >= line.text.length) window.clearInterval(typing)
      }, 26)
    }
    const hide = window.setTimeout(clearLine, 2600 + line.text.length * 55)
    return () => {
      window.clearInterval(typing)
      window.clearTimeout(hide)
    }
  }, [line, clearLine, reduced])
  if (!line || covered) return null
  return (
    <Html position={[0.18, 0.98, 0.1]} zIndexRange={[30, 20]} className="bubble-wrap">
      <div className="bubble" role="status" aria-live="polite">
        <span className="bubble-name">Marshal</span>
        <span className="bubble-text">
          {shown}
          <span className="sr-only">{line.text.slice(shown.length)}</span>
        </span>
      </div>
    </Html>
  )
}

export function Marshal() {
  const { camera } = useThree()
  const reduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, [])

  // rig refs
  const root = useRef<THREE.Group>(null)
  const hip = useRef<THREE.Group>(null)
  const neck = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)
  const earL = useRef<THREE.Group>(null)
  const earR = useRef<THREE.Group>(null)
  const legs = useRef<(THREE.Group | null)[]>([])
  const tail = useRef<(THREE.Group | null)[]>([])
  const eyes = useRef<(THREE.Mesh | null)[]>([])
  const tongue = useRef<THREE.Mesh>(null)

  const fur = useFur(FUR)
  const furLight = useFur(FUR_LIGHT)
  const furDark = useFur(FUR_DARK)
  const black = useMemo(() => new THREE.MeshStandardMaterial({ color: '#1a1310', roughness: 0.15 }), [])
  const eyeMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2a1709', roughness: 0.05 }), [])
  const white = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ffffff' }), [])
  const pink = useMemo(() => new THREE.MeshStandardMaterial({ color: '#d9757a', roughness: 0.5 }), [])

  // behaviour state (kept in a ref; this runs every frame)
  const st = useRef({
    pos: new THREE.Vector3(MARSHAL_SPOTS.rug[0], 0, MARSHAL_SPOTS.rug[1]),
    heading: -0.4,
    pose: 'sit' as Pose,
    target: { ...POSES.sit } as Params,
    cur: { ...POSES.sit } as Params,
    path: [] as [number, number][],
    arrivePose: 'sit' as Pose,
    faceVisitor: true,
    walkPhase: 0,
    walking: 0,
    look: new THREE.Vector3(),
    lookYaw: 0,
    lookPitch: 0,
    wag: 0.6,
    tilt: 0,
    blink: 0,
    nextBlink: 2,
    mode: 'host' as 'host' | 'wander' | 'sleep',
    modeSince: 0,
    tongue: 0,
    speed: 1.5,
    hopY: 0,
    hopV: 0,
    spin: 0,
    bowUntil: 0,
    zoom: null as [number, number][] | null,
  })

  const walkTo = (to: [number, number], pose: Pose, speed = 1.5) => {
    const s = st.current
    s.speed = speed
    if (reduced) {
      s.pos.set(to[0], 0, to[1])
      s.path = []
      s.pose = pose
      s.target = { ...POSES[pose] }
      return
    }
    s.path = planPath(s.pos, to)
    if (s.zoom) {
      s.path = s.zoom
      s.zoom = null
    }
    s.arrivePose = pose
    s.pose = 'stand'
    s.target = { ...POSES.stand }
  }

  // react to the visitor
  useEffect(() => {
    const unsub = useStudio.subscribe((state, prev) => {
      const s = st.current
      const t = performance.now() / 1000
      // first entry: welcome sequence
      if (state.entered && !prev.entered) {
        const say = useStudio.getState().say
        say(pick(marshalLines.welcome))
        window.setTimeout(() => !useStudio.getState().active && say(pick(marshalLines.intro)), 3600)
        window.setTimeout(() => !useStudio.getState().active && !useStudio.getState().hovered && say(pick(marshalLines.hint)), 8600)
      }
      // hover: look, wake up, comment
      if (state.hovered !== prev.hovered && state.hovered && !state.active) {
        if (s.mode === 'sleep') {
          s.mode = 'host'
          s.modeSince = t
          s.pose = 'sit'
          s.target = { ...POSES.sit }
          state.say(pick(marshalLines.wake))
        } else {
          const cat = categoryForObject(state.hovered)
          if (cat) state.say(cat.marshal.hover)
        }
        s.wag = 2
        if (s.hopY === 0) s.hopV = 1.5
      }
      // open / close
      if (state.active !== prev.active) {
        s.mode = 'host'
        s.modeSince = t
        if (state.active) {
          const o = OBJECTS[state.active as RoomObjectId]
          walkTo(o.marshal.pos, o.marshal.pose)
          s.wag = 1.5
          const cat = categoryForObject(state.active)
          state.say(cat ? cat.marshal.open : state.active === 'laptop' ? pick(marshalLines.contact) : pick(marshalLines.about))
        } else {
          walkTo(MARSHAL_SPOTS.rug, 'sit')
          if (prev.active) window.setTimeout(() => useStudio.getState().say(pick(marshalLines.returning)), 700)
        }
      }
      if (state.petCount !== prev.petCount) {
        if (s.mode === 'sleep') {
          s.mode = 'host'
          s.pose = 'sit'
          s.target = { ...POSES.sit }
        }
        s.modeSince = t
        s.wag = 3
        s.tilt = 0.35
        s.tongue = 1
        s.hopV = 2.3
        s.spin = Math.PI * 2
        state.say(pick(marshalLines.pet))
      }
    })
    return unsub
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // if the page loads directly on an open drawer, start beside it
  useEffect(() => {
    const a = useStudio.getState().active
    if (a) {
      const o = OBJECTS[a]
      st.current.pos.set(o.marshal.pos[0], 0, o.marshal.pos[1])
      st.current.pose = o.marshal.pose
      st.current.target = { ...POSES[o.marshal.pose] }
      st.current.cur = { ...POSES[o.marshal.pose] }
    }
  }, [])

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const s = st.current
    const now = state.clock.elapsedTime
    const tSec = performance.now() / 1000
    const studio = useStudio.getState()

    // ── idle life: he can't sit still. zoomies, play bows, little patrols; a nap only after a long wait ──
    const idleFor = (performance.now() - studio.lastInteraction) / 1000
    if (!studio.active && !studio.hovered && s.path.length === 0 && !reduced && studio.entered && tSec > s.bowUntil) {
      if (s.pose === 'bow') {
        s.pose = 'sit'
        s.target = { ...POSES.sit }
      }
      if (s.mode !== 'sleep' && idleFor > 90) {
        s.mode = 'sleep'
        s.modeSince = tSec
        walkTo(MARSHAL_SPOTS.sleep, 'lie')
        s.faceVisitor = false
      } else if (s.mode !== 'sleep' && idleFor > 5 && tSec - s.modeSince > 7 + Math.random() * 4) {
        s.mode = 'wander'
        s.modeSince = tSec
        const roll = Math.random()
        if (roll < 0.4) {
          // zoomies: two fast laps of the rug
          const [cx, cz] = MARSHAL_SPOTS.rug
          const lap: [number, number][] = []
          const dir = Math.random() < 0.5 ? 1 : -1
          for (let i = 1; i <= 16; i++) {
            const a = dir * (i / 8) * Math.PI * 2
            lap.push([cx + Math.cos(a) * 1.25, cz + Math.sin(a) * 0.85])
          }
          lap.push(MARSHAL_SPOTS.rug)
          s.zoom = lap
          walkTo(MARSHAL_SPOTS.rug, 'sit', 2.8)
          studio.say(pick(marshalLines.zoomies))
        } else if (roll < 0.65) {
          s.pose = 'bow'
          s.target = { ...POSES.bow }
          s.bowUntil = tSec + 1.6
          s.wag = 3
          s.hopV = 1.2
          if (Math.random() < 0.6) studio.say(pick(marshalLines.bow))
        } else {
          const spots = [MARSHAL_SPOTS.window, MARSHAL_SPOTS.palm, MARSHAL_SPOTS.shelf, MARSHAL_SPOTS.rug]
          walkTo(spots[Math.floor(Math.random() * spots.length)], 'sit', 1.7)
          if (Math.random() < 0.5) studio.say(pick(marshalLines.idle))
        }
      }
    }

    // ── locomotion ──
    if (s.path.length) {
      const [tx, tz] = s.path[0]
      const d = dist2(s.pos, tx, tz)
      const want = Math.atan2(tx - s.pos.x, tz - s.pos.z)
      let diff = want - s.heading
      diff = Math.atan2(Math.sin(diff), Math.cos(diff))
      s.heading += diff * Math.min(1, dt * 6)
      const facing = Math.abs(diff) < 0.9
      const speed = facing ? s.speed : 0.3
      // ease in to the stand pose before moving
      if (s.cur.hipY > 0.36) {
        const step = Math.min(d, speed * dt)
        s.pos.x += Math.sin(s.heading) * step
        s.pos.z += Math.cos(s.heading) * step
        s.walking = THREE.MathUtils.damp(s.walking, 1, 6, dt)
      }
      if (d < 0.06) {
        s.path.shift()
        if (!s.path.length) {
          s.pose = s.arrivePose
          s.target = { ...POSES[s.arrivePose] }
          s.faceVisitor = s.arrivePose !== 'lie'
        }
      }
    } else {
      s.walking = THREE.MathUtils.damp(s.walking, 0, 8, dt)
      if (s.faceVisitor) {
        const want = Math.atan2(camera.position.x - s.pos.x, camera.position.z - s.pos.z)
        let diff = want - s.heading
        diff = Math.atan2(Math.sin(diff), Math.cos(diff))
        // turn the body only partway; the head does the rest
        if (Math.abs(diff) > 0.5) s.heading += diff * Math.min(1, dt * 2)
      }
    }
    if (s.mode === 'sleep' && s.path.length === 0 && s.pose === 'lie' && Math.random() < dt * 0.08) studio.say(pick(marshalLines.sleep))

    // ── pose blending ──
    const k = reduced ? 20 : 4
    for (const key of Object.keys(s.cur) as (keyof Params)[]) s.cur[key] = THREE.MathUtils.damp(s.cur[key], s.target[key], k, dt)
    const c = s.cur
    const sleeping = s.mode === 'sleep' && s.pose === 'lie' && s.path.length === 0

    // ── look target: hovered object > visitor > ahead ──
    let lx: number, ly: number, lz: number
    const hov = studio.hovered ?? studio.active
    if (hov && !s.path.length) [lx, ly, lz] = OBJECTS[hov].hotspot
    else if (s.path.length) {
      lx = s.pos.x + Math.sin(s.heading) * 2
      ly = 0.4
      lz = s.pos.z + Math.cos(s.heading) * 2
    } else [lx, ly, lz] = [camera.position.x, camera.position.y * 0.55, camera.position.z]
    const yawTo = Math.atan2(lx - s.pos.x, lz - s.pos.z) - s.heading
    const yaw = THREE.MathUtils.clamp(Math.atan2(Math.sin(yawTo), Math.cos(yawTo)), -1.1, 1.1)
    const pitchTo = THREE.MathUtils.clamp(-Math.atan2(ly - 0.85, Math.hypot(lx - s.pos.x, lz - s.pos.z)), -0.6, 0.5)
    s.lookYaw = THREE.MathUtils.damp(s.lookYaw, sleeping ? 0.5 : yaw, 4, dt)
    s.lookPitch = THREE.MathUtils.damp(s.lookPitch, sleeping ? 0 : pitchTo, 4, dt)

    // ── apply to rig ──
    const r = root.current!
    s.hopV -= 9.8 * dt
    s.hopY = Math.max(0, s.hopY + s.hopV * dt)
    if (s.hopY === 0 && s.hopV < 0) s.hopV = 0
    s.spin = THREE.MathUtils.damp(s.spin, 0, 4, dt)
    r.position.copy(s.pos)
    r.position.y = s.hopY
    r.rotation.y = s.heading + s.spin
    const gait = s.walking
    s.walkPhase += dt * (6 + s.speed * 4) * gait
    const bob = Math.abs(Math.sin(s.walkPhase)) * 0.025 * gait
    const breathe = Math.sin(now * (sleeping ? 1.3 : 2.2)) * (sleeping ? 0.012 : 0.006)
    hip.current!.position.y = c.hipY + bob + breathe
    hip.current!.rotation.x = c.pitch
    hip.current!.scale.set(1 + breathe, 1 + breathe, 1)

    // legs: 0 FL, 1 FR, 2 HL, 3 HR — counter-rotate body pitch so legs stay planted
    const swing = Math.sin(s.walkPhase) * 0.55 * gait
    const L = legs.current
    if (L[0]) L[0].rotation.x = c.front - c.pitch + swing
    if (L[1]) L[1].rotation.x = c.front - c.pitch - swing
    if (L[2]) L[2].rotation.x = c.hind - c.pitch - swing * 0.9
    if (L[3]) L[3].rotation.x = c.hind - c.pitch + swing * 0.9
    for (const i of [0, 1]) L[i]?.scale.set(1, c.frontScale, 1)
    for (const i of [2, 3]) L[i]?.scale.set(1, c.hindScale, 1)

    // neck & head
    s.tilt = THREE.MathUtils.damp(s.tilt, studio.hovered ? 0.22 : Math.sin(now * 0.9) * 0.16, 2.5, dt)
    neck.current!.rotation.x = -c.pitch * 0.85 - c.neck * 0.2 + c.headDrop
    neck.current!.rotation.y = s.lookYaw * 0.55
    head.current!.rotation.x = s.lookPitch * 0.8 + Math.sin(s.walkPhase * 2) * 0.03 * gait
    head.current!.rotation.y = s.lookYaw * 0.45
    head.current!.rotation.z = s.tilt + (sleeping ? 0.15 : 0)

    // ears flop with motion and attention
    const earFlop = c.ear + Math.sin(s.walkPhase) * 0.12 * gait + (studio.hovered ? 0.18 : 0)
    if (earL.current) earL.current.rotation.z = -earFlop
    if (earR.current) earR.current.rotation.z = earFlop

    // tail: wag amplitude decays back to a calm sway
    s.wag = THREE.MathUtils.damp(s.wag, sleeping ? 0 : 1, 0.6, dt)
    const wagSpeed = 6 + s.wag * 5
    tail.current.forEach((seg, i) => {
      if (!seg) return
      seg.rotation.y = Math.sin(now * wagSpeed - i * 0.6) * (0.18 + s.wag * 0.22)
      seg.rotation.x = i === 0 ? c.tailLift - c.pitch * 0.6 : 0.18
    })

    // blink, eyes closed while sleeping
    s.nextBlink -= dt
    if (s.nextBlink < 0) {
      s.blink = 1
      s.nextBlink = 2.5 + Math.random() * 4
    }
    s.blink = Math.max(0, s.blink - dt * 7)
    const open = sleeping ? 0.08 : 1 - Math.sin(s.blink * Math.PI) * 0.92
    eyes.current.forEach((e) => e?.scale.set(1, open * 1.05, 0.8))

    // a happy pant after being petted, or while walking
    s.tongue = THREE.MathUtils.damp(s.tongue, sleeping ? 0 : gait > 0.5 ? 1 : 0.7, 1.2, dt)
    if (tongue.current) {
      tongue.current.scale.set(1, 1, Math.max(0.001, s.tongue))
      tongue.current.visible = s.tongue > 0.05
    }
  })

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    useStudio.getState().pet()
  }

  return (
    <group
      ref={root}
      onClick={onClick}
      onPointerOver={(e) => {
        e.stopPropagation()
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => (document.body.style.cursor = '')}
    >
      <Bubble />
      {/* soft contact shadow blob under him */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.008, 0.05]}>
        <circleGeometry args={[0.42, 24]} />
        <meshBasicMaterial color="#5a4630" transparent opacity={0.12} depthWrite={false} />
      </mesh>
      <group ref={hip} position={[0, 0.44, -0.28]}>
        {/* body */}
        <mesh material={fur} position={[0, 0.03, 0.27]} scale={[0.2, 0.2, 0.4]} castShadow>
          <sphereGeometry args={[1, 28, 20]} />
        </mesh>
        {/* haunch & rump */}
        <mesh material={fur} position={[0, 0.02, 0.0]} scale={[0.19, 0.19, 0.17]} castShadow>
          <sphereGeometry args={[1, 20, 16]} />
        </mesh>
        {/* chest feathering */}
        <mesh material={furLight} position={[0, -0.04, 0.55]} scale={[0.16, 0.19, 0.14]} castShadow>
          <sphereGeometry args={[1, 20, 16]} />
        </mesh>
        <mesh material={furLight} position={[0, -0.15, 0.36]} scale={[0.13, 0.07, 0.2]}>
          <sphereGeometry args={[1, 16, 12]} />
        </mesh>

        {/* legs: front at the shoulder, hind at the hip */}
        {(
          [
            [-0.1, -0.06, 0.5, 0.33, false],
            [0.1, -0.06, 0.5, 0.33, false],
            [-0.12, -0.02, 0.02, 0.4, true],
            [0.12, -0.02, 0.02, 0.4, true],
          ] as const
        ).map(([x, y, z, len, hind], i) => (
          <group key={i} position={[x, y, z]} ref={(g) => void (legs.current[i] = g)}>
            {hind && (
              <mesh material={fur} position={[x * 0.25, -0.06, 0.02]} scale={[0.085, 0.16, 0.13]} castShadow>
                <sphereGeometry args={[1, 16, 12]} />
              </mesh>
            )}
            <mesh material={hind ? fur : furLight} position={[0, -len / 2, 0]} castShadow>
              <capsuleGeometry args={[hind ? 0.052 : 0.055, len - 0.08, 6, 12]} />
            </mesh>
            {/* feathering on the back of the legs */}
            <mesh material={furLight} position={[0, -len * 0.45, -0.035]} scale={[0.035, len * 0.33, 0.04]}>
              <sphereGeometry args={[1, 10, 8]} />
            </mesh>
            <mesh material={furLight} position={[0, -len + 0.02, 0.035]} scale={[0.062, 0.038, 0.085]} castShadow>
              <sphereGeometry args={[1, 14, 10]} />
            </mesh>
          </group>
        ))}

        {/* tail: three feathered segments */}
        <group position={[0, 0.1, -0.12]}>
          <group ref={(g) => void (tail.current[0] = g)} rotation-x={0.7}>
            <mesh material={fur} position={[0, 0, -0.08]} scale={[0.045, 0.05, 0.11]} castShadow>
              <sphereGeometry args={[1, 12, 10]} />
            </mesh>
            <group position={[0, 0, -0.16]} ref={(g) => void (tail.current[1] = g)}>
              <mesh material={furLight} position={[0, -0.02, -0.08]} scale={[0.05, 0.075, 0.12]} castShadow>
                <sphereGeometry args={[1, 12, 10]} />
              </mesh>
              <group position={[0, -0.01, -0.17]} ref={(g) => void (tail.current[2] = g)}>
                <mesh material={furLight} position={[0, -0.02, -0.07]} scale={[0.04, 0.065, 0.1]} castShadow>
                  <sphereGeometry args={[1, 12, 10]} />
                </mesh>
              </group>
            </group>
          </group>
        </group>

        {/* neck and head */}
        <group ref={neck} position={[0, 0.08, 0.56]}>
          <mesh material={fur} position={[0, 0.1, 0.03]} rotation-x={0.5} scale={[0.12, 0.17, 0.12]} castShadow>
            <sphereGeometry args={[1, 16, 12]} />
          </mesh>
          {/* hot-pink collar with a gold tag */}
          <mesh position={[0, 0.14, 0.04]} rotation-x={Math.PI / 2 - 0.5}>
            <torusGeometry args={[0.105, 0.022, 10, 28]} />
            <meshPhysicalMaterial color="#ff2f8e" roughness={0.25} clearcoat={1} />
          </mesh>
          <mesh position={[0, 0.07, 0.14]} rotation-x={-0.3}>
            <cylinderGeometry args={[0.028, 0.028, 0.008, 6]} />
            <meshStandardMaterial color="#ffc94a" metalness={1} roughness={0.2} />
          </mesh>
          <group ref={head} position={[0, 0.24, 0.08]}>
            <mesh material={fur} scale={[0.155, 0.145, 0.16]} castShadow>
              <sphereGeometry args={[1, 28, 20]} />
            </mesh>
            {/* soft brow ridge */}
            <mesh material={fur} position={[0, 0.045, 0.07]} scale={[0.13, 0.06, 0.1]}>
              <sphereGeometry args={[1, 16, 12]} />
            </mesh>
            {/* muzzle */}
            <mesh material={furLight} position={[0, -0.045, 0.14]} rotation-x={Math.PI / 2} scale={[1, 1, 0.85]} castShadow>
              <capsuleGeometry args={[0.068, 0.09, 6, 14]} />
            </mesh>
            <mesh material={furLight} position={[0, -0.09, 0.12]} scale={[0.06, 0.035, 0.08]}>
              <sphereGeometry args={[1, 12, 10]} />
            </mesh>
            <mesh material={black} position={[0, -0.02, 0.25]} scale={[0.036, 0.027, 0.026]}>
              <sphereGeometry args={[1, 16, 12]} />
            </mesh>
            <mesh ref={tongue} material={pink} position={[0, -0.105, 0.17]} scale={[1, 1, 0.001]}>
              <boxGeometry args={[0.045, 0.006, 0.09]} />
            </mesh>
            {/* eyes with a catchlight */}
            {[-1, 1].map((sx, i) => (
              <group key={sx} position={[sx * 0.068, 0.025, 0.125]}>
                <mesh ref={(m) => void (eyes.current[i] = m)} material={eyeMat}>
                  <sphereGeometry args={[0.029, 16, 12]} />
                </mesh>
                <mesh material={white} position={[sx * 0.006 + 0.004, 0.011, 0.018]}>
                  <sphereGeometry args={[0.0065, 8, 6]} />
                </mesh>
              </group>
            ))}
            {/* floppy ears */}
            {[-1, 1].map((sx) => (
              <group key={sx} ref={sx < 0 ? earL : earR} position={[sx * 0.12, 0.07, -0.02]}>
                <mesh material={furDark} position={[sx * 0.025, -0.09, 0.01]} rotation-z={sx * 0.15} scale={[0.035, 0.11, 0.08]} castShadow>
                  <sphereGeometry args={[1, 14, 12]} />
                </mesh>
              </group>
            ))}
          </group>
        </group>
      </group>
      {/* generous invisible hit area so he is easy to click */}
      <mesh position={[0, 0.5, 0.05]} visible={false}>
        <boxGeometry args={[0.6, 1, 1.1]} />
      </mesh>
    </group>
  )
}
