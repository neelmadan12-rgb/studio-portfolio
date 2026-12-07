import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useStudio } from '../state/store'
import { Cabinets } from './Cabinets'
import { CAMERA, OBJECTS, type V3 } from './layout'
import { Glam } from './Glam'
import { Marshal } from './Marshal'
import { Props } from './Props'
import { Room } from './Room'
import { Shelves } from './Shelves'
import { WallDisplay } from './WallDisplay'
import { Worktable } from './Worktable'

function CameraRig({ view, reduced }: { view: 'room' | 'work'; reduced: boolean }) {
  const { camera, size } = useThree()
  const look = useRef(new THREE.Vector3(...CAMERA.desktop.look))
  const pointer = useRef({ x: 0, y: 0 })
  useEffect(() => {
    const on = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', on)
    return () => window.removeEventListener('pointermove', on)
  }, [])
  const tmpPos = useMemo(() => new THREE.Vector3(), [])
  const tmpLook = useMemo(() => new THREE.Vector3(), [])
  useFrame((_, dt) => {
    const portrait = size.width / size.height < 0.9
    const base = portrait ? CAMERA.portrait : CAMERA.desktop
    const cam = camera as THREE.PerspectiveCamera
    const active = useStudio.getState().active
    let pos: V3 = base.pos
    let tgt: V3 = base.look
    if (active) {
      pos = OBJECTS[active].cam
      tgt = OBJECTS[active].look
      if (portrait) {
        // step back a little on narrow screens
        pos = [pos[0] + (pos[0] - tgt[0]) * 0.45, pos[1] + 0.3, pos[2] + (pos[2] - tgt[2]) * 0.45]
      }
    } else if (view === 'work') {
      pos = CAMERA.work.pos
      tgt = CAMERA.work.look
    }
    tmpPos.set(...pos)
    tmpLook.set(...tgt)
    if (!active && !reduced) {
      tmpPos.x += pointer.current.x * 0.35
      tmpPos.y += -pointer.current.y * 0.18
    }
    const k = reduced ? 50 : active ? 3.2 : 2
    camera.position.x = THREE.MathUtils.damp(camera.position.x, tmpPos.x, k, dt)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, tmpPos.y, k, dt)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, tmpPos.z, k, dt)
    look.current.x = THREE.MathUtils.damp(look.current.x, tmpLook.x, k, dt)
    look.current.y = THREE.MathUtils.damp(look.current.y, tmpLook.y, k, dt)
    look.current.z = THREE.MathUtils.damp(look.current.z, tmpLook.z, k, dt)
    camera.lookAt(look.current)
    const fov = portrait ? CAMERA.portrait.fov : CAMERA.desktop.fov
    if (Math.abs(cam.fov - fov) > 0.01) {
      cam.fov = THREE.MathUtils.damp(cam.fov, fov, 4, dt)
      cam.updateProjectionMatrix()
    }
  })
  return null
}

function Lights({ shadowSize }: { shadowSize: number }) {
  const sun = useRef<THREE.DirectionalLight>(null)
  const target = useMemo(() => {
    const o = new THREE.Object3D()
    o.position.set(-2.2, 0, 0.5)
    return o
  }, [])
  return (
    <>
      <hemisphereLight args={['#ffc9e4', '#2a0f24', 0.95]} />
      <ambientLight intensity={0.35} color="#ffd0e6" />
      {/* late-morning sun through the jaali window */}
      <primitive object={target} />
      <directionalLight
        ref={sun}
        position={[-11, 7.4, 1.6]}
        target={target}
        intensity={3.4}
        color="#ff9ccf"
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-camera-near={1}
        shadow-camera-far={25}
      />
      {/* soft fill from the open front of the room (no shadows) */}
      <directionalLight
        position={[7, 9, 9]}
        intensity={1.25}
        color="#ffe1c8"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-radius={6}
        shadow-bias={-0.0006}
        shadow-normalBias={0.03}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-camera-far={30}
      />
      <directionalLight position={[4, 5, -2]} intensity={0.3} color="#c86bff" castShadow={false} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2} position={[-6, 3, 1]} scale={[3, 4, 1]} color="#ff9ad0" />
        <Lightformer form="rect" intensity={1} position={[6, 5, 6]} scale={[8, 4, 1]} color="#ffffff" />
        <Lightformer form="ring" intensity={1.2} position={[0, 6, 0]} scale={4} color="#ffb627" />
      </Environment>
    </>
  )
}

export default function Scene({ view, reduced, low }: { view: 'room' | 'work'; reduced: boolean; low: boolean }) {
  const covered = useStudio((s) => s.covered)
  const [dpr, setDpr] = useState(low ? 1.25 : Math.min(2, window.devicePixelRatio || 1))
  return (
    <Canvas
      className="studio-canvas"
      shadows={{ type: THREE.PCFSoftShadowMap }}
      dpr={dpr}
      frameloop={covered ? 'never' : 'always'}
      camera={{ position: CAMERA.desktop.pos, fov: CAMERA.desktop.fov, near: 0.1, far: 60 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.2, powerPreference: 'high-performance' }}
      onPointerMissed={() => useStudio.getState().setHovered(null)}
      aria-label="An interactive 3D studio. Use the numbered buttons to open each part of the portfolio."
    >
      {/* drop resolution on slower devices rather than dropping frames */}
      <PerformanceMonitor onDecline={() => setDpr((d) => Math.max(1, d - 0.5))} />
      <color attach="background" args={['#120810']} />
      <fog attach="fog" args={['#120810', 18, 34]} />
      <Suspense fallback={null}>
        <Lights shadowSize={low ? 1024 : 2048} />
        <Room />
        <Worktable />
        <Cabinets />
        <Shelves />
        <WallDisplay />
        <Props />
        <Glam low={low} />
        <Marshal />
      </Suspense>
      <CameraRig view={view} reduced={reduced} />
    </Canvas>
  )
}
