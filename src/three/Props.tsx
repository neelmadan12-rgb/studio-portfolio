import { useMemo } from 'react'
import * as THREE from 'three'
import { Hotspot } from './Interactive'
import { FURNITURE } from './layout'
import { mat } from './materials'
import { ArecaPalm, Monstera, SnakePlant } from './Plants'
import { dhurrieTexture } from './textures'

function Rug() {
  const { x, z, w, d, rot } = FURNITURE.rug
  const tex = dhurrieTexture()
  return (
    <mesh position={[x, 0.006, z]} rotation={[-Math.PI / 2, 0, rot]} receiveShadow>
      <planeGeometry args={[w, d]} />
      <meshStandardMaterial map={tex} alphaTest={0.4} transparent={false} roughness={1} polygonOffset polygonOffsetFactor={-1} />
    </mesh>
  )
}

/** Moodha — a woven cane stool with an hourglass waist */
function Moodha() {
  const { x, z } = FURNITURE.moodha
  const geo = useMemo(() => {
    const pts: THREE.Vector2[] = []
    for (let i = 0; i <= 16; i++) {
      const t = i / 16
      pts.push(new THREE.Vector2(0.2 - Math.sin(t * Math.PI) * 0.07, t * 0.42))
    }
    return new THREE.LatheGeometry(pts, 28)
  }, [])
  const weave = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const g = c.getContext('2d')!
    g.fillStyle = '#c9a36b'
    g.fillRect(0, 0, 128, 128)
    g.strokeStyle = 'rgba(90,60,30,0.45)'
    g.lineWidth = 2
    for (let i = -128; i < 256; i += 10) {
      g.beginPath()
      g.moveTo(i, 0)
      g.lineTo(i + 128, 128)
      g.moveTo(i + 128, 0)
      g.lineTo(i, 128)
      g.stroke()
    }
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(6, 2)
    return t
  }, [])
  return (
    <group position={[x, 0, z]}>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial map={weave} roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.425, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.21, 0.21, 0.03, 28]} />
        <meshStandardMaterial color="#a9472b" roughness={1} />
      </mesh>
    </group>
  )
}

/** A large brass urli on a low carved stand, with floating marigolds */
function Urli() {
  const { x, z } = FURNITURE.urli
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.16, 0]} material={mat.carved('band', 'teak')} castShadow receiveShadow>
        <cylinderGeometry args={[0.36, 0.3, 0.32, 8]} />
      </mesh>
      <mesh position={[0, 0.42, 0]} material={mat.brass()} castShadow>
        <sphereGeometry args={[0.36, 36, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2.4]} />
      </mesh>
      <mesh position={[0, 0.405, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.34, 36]} />
        <meshStandardMaterial color="#5f7d78" roughness={0.08} metalness={0.3} />
      </mesh>
      {Array.from({ length: 14 }, (_, i) => {
        const a = i * 2.4
        const r = 0.08 + (i % 4) * 0.06
        return (
          <mesh key={i} position={[Math.cos(a) * r, 0.415, Math.sin(a) * r]}>
            <sphereGeometry args={[0.026, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={i % 3 ? '#e8871e' : '#f2b632'} roughness={0.85} />
          </mesh>
        )
      })}
    </group>
  )
}

export function Props() {
  return (
    <group>
      <Rug />
      <Moodha />
      <Urli />
      <ArecaPalm position={[-4.35, 0, -2.25]} />
      <Monstera position={[4.4, 0, -3.35]} />
      <SnakePlant position={[0.95, 0, -3.62]} />
      <Hotspot id="sketchbook" />
      <Hotspot id="laptop" />
    </group>
  )
}
