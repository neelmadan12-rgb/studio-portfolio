import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { useStudio } from '../state/store'
import { Hotspot, Interactive } from './Interactive'
import { ROOM } from './layout'
import { mat } from './materials'
import { blockPrint, miniatureBotanical, photoPlaceholder } from './textures'

type Frame = { x: number; y: number; w: number; h: number; art: THREE.Texture; frame: 'carved' | 'brass' | 'white' | 'none'; tilt?: number }

function frames(): Frame[] {
  return [
    { x: -1.88, y: 2.2, w: 0.66, h: 0.86, art: miniatureBotanical(1), frame: 'carved' },
    { x: -1.12, y: 2.56, w: 0.44, h: 0.44, art: blockPrint(4, '#a9472b', '#33406b'), frame: 'brass' },
    { x: -1.12, y: 1.86, w: 0.44, h: 0.56, art: photoPlaceholder(1, 'CAMPAIGN', 320, 400), frame: 'white' },
    { x: -0.42, y: 2.26, w: 0.52, h: 0.68, art: miniatureBotanical(2), frame: 'carved' },
    { x: 0.2, y: 2.68, w: 0.34, h: 0.42, art: photoPlaceholder(2, 'PHOTO', 320, 400), frame: 'white', tilt: 0.03 },
    { x: 0.2, y: 2.0, w: 0.34, h: 0.42, art: blockPrint(7, '#33406b', '#c8963c', '#ece4d2'), frame: 'brass' },
    // a loose, slightly crooked print — the "experimental" corner
    { x: -0.42, y: 1.6, w: 0.3, h: 0.22, art: photoPlaceholder(3, 'TEST', 300, 220), frame: 'none', tilt: -0.07 },
  ]
}

function FrameMesh({ f, i }: { f: Frame; i: number }) {
  const ref = useRef<THREE.Group>(null)
  useFrame((state, dt) => {
    const h = useStudio.getState().hovered === 'wall'
    const target = (f.tilt ?? 0) + (h ? Math.sin(state.clock.elapsedTime * 1.6 + i) * 0.025 : 0)
    if (ref.current) ref.current.rotation.z = THREE.MathUtils.damp(ref.current.rotation.z, target, 4, dt)
  })
  const border = f.frame === 'carved' ? 0.07 : f.frame === 'none' ? 0 : 0.025
  const frameMat = f.frame === 'carved' ? mat.carved('frame') : f.frame === 'brass' ? mat.brass() : mat.lacquer()
  return (
    <group ref={ref} position={[f.x, f.y, ROOM.z0 + 0.02]}>
      {f.frame !== 'none' && (
        <mesh material={frameMat} castShadow>
          <boxGeometry args={[f.w + border * 2, f.h + border * 2, 0.035]} />
        </mesh>
      )}
      {f.frame === 'white' && (
        <mesh position={[0, 0, 0.018]}>
          <planeGeometry args={[f.w, f.h]} />
          <meshStandardMaterial color="#fbf8f2" />
        </mesh>
      )}
      <mesh position={[0, 0, 0.019 + (f.frame === 'none' ? -0.015 : 0)]} castShadow={f.frame === 'none'}>
        <planeGeometry args={f.frame === 'white' ? [f.w * 0.78, f.h * 0.78] : [f.w, f.h]} />
        <meshStandardMaterial map={f.art} roughness={0.85} />
      </mesh>
      {f.frame === 'none' && (
        // a strip of tape holding it up
        <mesh position={[0, f.h / 2 - 0.01, 0.008]} rotation-z={0.1}>
          <planeGeometry args={[0.08, 0.025]} />
          <meshStandardMaterial color="#e3c98f" transparent opacity={0.85} />
        </mesh>
      )}
    </group>
  )
}

export function WallDisplay() {
  return (
    <group>
      <Interactive id="wall">
        {frames().map((f, i) => (
          <FrameMesh key={i} f={f} i={i} />
        ))}
        {/* brass picture rail with clipped polaroids — the inspiration archive */}
        <mesh position={[-0.9, 3.2, ROOM.z0 + 0.03]} rotation-z={Math.PI / 2} material={mat.brass()}>
          <cylinderGeometry args={[0.008, 0.008, 2.9, 10]} />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <group key={i} position={[-2.15 + i * 0.5, 3.07, ROOM.z0 + 0.035]} rotation-z={Math.sin(i * 3.3) * 0.06}>
            <mesh>
              <planeGeometry args={[0.16, 0.19]} />
              <meshStandardMaterial color="#fbf8f2" />
            </mesh>
            <mesh position={[0, 0.015, 0.001]}>
              <planeGeometry args={[0.13, 0.13]} />
              <meshStandardMaterial map={photoPlaceholder(10 + i, 'REF', 200, 200)} />
            </mesh>
            <mesh position={[0, 0.1, 0.005]} material={mat.brass()}>
              <boxGeometry args={[0.025, 0.03, 0.01]} />
            </mesh>
          </group>
        ))}
        {/* invisible hit area so the whole wall is easy to click */}
        <mesh position={[-0.9, 2.35, ROOM.z0 + 0.06]} visible={false}>
          <planeGeometry args={[2.9, 2.0]} />
        </mesh>
      </Interactive>
      <Hotspot id="wall" />
    </group>
  )
}
