/**
 * The glam layer: a pink neon sign, a mirror-work (lippan-style) wall piece,
 * a floor rangoli, and a little glitter in the air.
 */
import { Sparkles } from '@react-three/drei'
import { useMemo } from 'react'
import * as THREE from 'three'
import { ROOM } from './layout'
import { mat } from './materials'
import { neonTexture, rangoliTexture } from './textures'

function NeonSign() {
  const tex = neonTexture('come in ♥')
  return (
    <group position={[-3.55, 3.2, ROOM.z0 + 0.03]}>
      <mesh>
        <planeGeometry args={[1.5, 0.375]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} depthWrite={false} />
      </mesh>
      <pointLight position={[0, -0.2, 0.5]} color="#ff4f9e" intensity={4} distance={4.5} decay={2} />
    </group>
  )
}

/** Mirror-work wall piece: a plum clay disc studded with tiny mirrors */
function MirrorWork() {
  const mirror = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ffe6f2', metalness: 1, roughness: 0.04 }), [])
  const clay = useMemo(() => new THREE.MeshStandardMaterial({ color: '#5a1d4a', roughness: 0.85 }), [])
  const rings: [number, number, number][] = [
    [0, 1, 0.07],
    [0.15, 8, 0.035],
    [0.27, 14, 0.03],
    [0.38, 20, 0.024],
  ]
  return (
    <group position={[ROOM.x0 + 0.02, 2.15, -2.35]} rotation-y={Math.PI / 2}>
      <mesh material={clay} rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.46, 0.46, 0.03, 48]} />
      </mesh>
      <mesh material={mat.brass()} position={[0, 0, 0.017]}>
        <torusGeometry args={[0.44, 0.012, 8, 64]} />
      </mesh>
      {rings.flatMap(([r, n, size], ri) =>
        Array.from({ length: n }, (_, i) => {
          const a = (i / n) * Math.PI * 2 + ri * 0.2
          return (
            <group key={`${ri}-${i}`} position={[Math.cos(a) * r, Math.sin(a) * r, 0.018]}>
              <mesh material={mirror}>
                <circleGeometry args={[size, 20]} />
              </mesh>
              <mesh material={mat.brass()} position={[0, 0, -0.001]}>
                <ringGeometry args={[size, size * 1.35, 20]} />
              </mesh>
            </group>
          )
        }),
      )}
    </group>
  )
}

function Rangoli() {
  return (
    <mesh rotation-x={-Math.PI / 2} position={[-2.7, 0.006, 2.35]}>
      <planeGeometry args={[1.35, 1.35]} />
      <meshStandardMaterial map={rangoliTexture()} transparent depthWrite={false} roughness={0.9} polygonOffset polygonOffsetFactor={-2} />
    </mesh>
  )
}

export function Glam({ low }: { low: boolean }) {
  return (
    <group>
      <NeonSign />
      <MirrorWork />
      <Rangoli />
      <Sparkles count={low ? 30 : 70} scale={[9, 3.4, 7]} position={[0, 1.9, 0]} size={3} speed={0.35} opacity={0.8} color="#ffc2df" />
      {/* jewel-tone accent lights */}
      <pointLight position={[2.65, 2.6, -3.4]} color="#ff4f9e" intensity={5} distance={5} decay={2} />
      <pointLight position={[-1.2, 2.4, -3.0]} color="#ffb627" intensity={2.5} distance={4.5} decay={2} />
      <pointLight position={[3.5, 1.5, 1.5]} color="#2fb5c9" intensity={2} distance={5} decay={2} />
    </group>
  )
}
