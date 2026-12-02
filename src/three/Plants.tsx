import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mat } from './materials'
import { rng } from './textures'

function lathe(points: number[], seg = 32) {
  const v: THREE.Vector2[] = []
  for (let i = 0; i < points.length; i += 2) v.push(new THREE.Vector2(points[i], points[i + 1]))
  return new THREE.LatheGeometry(v, seg)
}

/* Money plant: trailing heart-shaped leaves */
const heartGeo = (() => {
  const s = new THREE.Shape()
  s.moveTo(0, 0)
  s.bezierCurveTo(0.02, 0.012, 0.03, 0.04, 0, 0.06)
  s.bezierCurveTo(-0.03, 0.04, -0.02, 0.012, 0, 0)
  const g = new THREE.ShapeGeometry(s, 6)
  g.rotateX(-Math.PI / 2)
  return g
})()

export function HeartVine({ length = 1, seed = 1 }: { length?: number; seed?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const { curve, count } = useMemo(() => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.13, 0),
      new THREE.Vector3(0.05, 0.16, 0.12),
      new THREE.Vector3(0.08, 0.02, 0.22),
      new THREE.Vector3(0.04, -length * 0.5, 0.25),
      new THREE.Vector3(0.1, -length, 0.24),
    ])
    return { curve: c, count: Math.round(length * 34) }
  }, [length])
  useLayoutEffect(() => {
    const r = rng(seed)
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const e = new THREE.Euler()
    for (let i = 0; i < count; i++) {
      const p = curve.getPoint(i / count)
      const side = i % 2 ? 1 : -1
      e.set(-0.9 + r() * 0.5, side * (0.9 + r() * 0.8), side * 0.4)
      q.setFromEuler(e)
      const s = 0.8 + r() * 0.6
      m.compose(p.add(new THREE.Vector3(side * 0.015, 0, 0)), q, new THREE.Vector3(s, s, s))
      ref.current!.setMatrixAt(i, m)
    }
    ref.current!.instanceMatrix.needsUpdate = true
  }, [curve, count, seed])
  const tube = useMemo(() => new THREE.TubeGeometry(curve, 40, 0.003, 4), [curve])
  return (
    <group>
      <mesh geometry={tube} material={mat.stem()} />
      <instancedMesh ref={ref} args={[heartGeo, mat.leafLight(), count]} castShadow />
    </group>
  )
}

/* Areca palm: arching fronds with instanced leaflets */
export function ArecaPalm({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const leaflets = useRef<THREE.InstancedMesh>(null)
  const group = useRef<THREE.Group>(null)
  const fronds = useMemo(() => {
    const r = rng(21)
    return Array.from({ length: 9 }, (_, i) => {
      const a = (i / 9) * Math.PI * 2 + r() * 0.4
      const h = 1.2 + r() * 0.7
      const reach = 0.45 + r() * 0.35
      const c = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(Math.cos(a) * 0.05, 0.45, Math.sin(a) * 0.05),
        new THREE.Vector3(Math.cos(a) * reach * 0.3, 0.45 + h, Math.sin(a) * reach * 0.3),
        new THREE.Vector3(Math.cos(a) * reach * 1.6, 0.45 + h * 0.72, Math.sin(a) * reach * 1.6),
      )
      return { c, a }
    })
  }, [])
  const perSide = 26
  const total = fronds.length * perSide * 2
  const leafGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.028, 0.34, 1, 3)
    g.translate(0, -0.17, 0)
    return g
  }, [])
  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const up = new THREE.Vector3()
    let k = 0
    const r = rng(9)
    for (const { c } of fronds) {
      for (let i = 0; i < perSide; i++) {
        const t = 0.25 + (i / perSide) * 0.75
        const p = c.getPoint(t)
        const tan = c.getTangent(t)
        for (const side of [-1, 1]) {
          const side3 = new THREE.Vector3().crossVectors(tan, new THREE.Vector3(0, 1, 0)).normalize().multiplyScalar(side)
          // leaflet hangs outward and down from the rachis
          const dir = side3.clone().multiplyScalar(0.7).add(new THREE.Vector3(0, -0.75, 0)).add(tan.clone().multiplyScalar(0.25)).normalize()
          q.setFromUnitVectors(up.set(0, -1, 0), dir)
          const len = Math.sin(t * Math.PI) * 0.9 + 0.3 + r() * 0.1
          m.compose(p, q, new THREE.Vector3(1, len, 1))
          leaflets.current!.setMatrixAt(k++, m)
        }
      }
    }
    leaflets.current!.instanceMatrix.needsUpdate = true
  }, [fronds, leafGeo])
  useFrame(({ clock }) => {
    if (group.current) group.current.rotation.z = Math.sin(clock.elapsedTime * 0.6) * 0.008
  })
  const stems = useMemo(() => fronds.map(({ c }) => new THREE.TubeGeometry(c, 20, 0.008, 5)), [fronds])
  return (
    <group position={position} scale={scale}>
      <mesh geometry={lathe([0, 0, 0.2, 0, 0.26, 0.05, 0.29, 0.25, 0.3, 0.42, 0.33, 0.44, 0.33, 0.48, 0.29, 0.48])} material={mat.terracotta()} castShadow receiveShadow />
      <mesh position={[0, 0.45, 0]} rotation-x={-Math.PI / 2} material={mat.soil()}>
        <circleGeometry args={[0.29, 24]} />
      </mesh>
      <group ref={group}>
        {stems.map((g, i) => (
          <mesh key={i} geometry={g} material={mat.stem()} castShadow />
        ))}
        <instancedMesh ref={leaflets} args={[leafGeo, mat.leaf(), total]} castShadow />
      </group>
    </group>
  )
}

/* Monstera: leaves painted to a canvas with their characteristic splits */
function monsteraTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')!
  g.fillStyle = '#2f5b33'
  g.beginPath()
  g.moveTo(128, 250)
  g.bezierCurveTo(10, 220, 0, 60, 128, 14)
  g.bezierCurveTo(256, 60, 246, 220, 128, 250)
  g.fill()
  // splits
  g.globalCompositeOperation = 'destination-out'
  g.lineWidth = 9
  for (let i = 0; i < 6; i++) {
    const y = 60 + i * 30
    for (const s of [-1, 1]) {
      g.beginPath()
      g.moveTo(128 + s * 120, y - 20)
      g.quadraticCurveTo(128 + s * 70, y + 4, 128 + s * (34 + (i % 2) * 12), y + 18)
      g.stroke()
    }
  }
  g.globalCompositeOperation = 'source-over'
  g.strokeStyle = '#5c8a4a'
  g.lineWidth = 3
  g.beginPath()
  g.moveTo(128, 248)
  g.lineTo(128, 24)
  g.stroke()
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

export function Monstera({ position }: { position: [number, number, number] }) {
  const leafMat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: monsteraTexture(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.55 }),
    [],
  )
  const leaves = useMemo(() => {
    const r = rng(5)
    return Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2 + r()
      const h = 0.7 + r() * 0.8
      const out = 0.25 + r() * 0.35
      const tip = new THREE.Vector3(Math.cos(a) * out, h, Math.sin(a) * out)
      const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0.38, 0), new THREE.Vector3(Math.cos(a) * 0.05, h * 0.9, Math.sin(a) * 0.05), tip)
      return { tip, a, curve, size: 0.42 + r() * 0.2 }
    })
  }, [])
  return (
    <group position={position}>
      <mesh geometry={lathe([0, 0, 0.18, 0, 0.24, 0.06, 0.25, 0.3, 0.23, 0.38, 0.25, 0.4])} material={mat.ceramicIndigo()} castShadow receiveShadow />
      <mesh position={[0, 0.37, 0]} rotation-x={-Math.PI / 2} material={mat.soil()}>
        <circleGeometry args={[0.23, 24]} />
      </mesh>
      {leaves.map(({ tip, a, curve, size }, i) => (
        <group key={i}>
          <mesh geometry={new THREE.TubeGeometry(curve, 12, 0.008, 5)} material={mat.stem()} castShadow />
          <mesh position={tip} rotation={[-0.9, -a + Math.PI / 2, 0]} material={leafMat} castShadow>
            <planeGeometry args={[size, size]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* Snake plant in a terracotta pot — upright, architectural */
export function SnakePlant({ position }: { position: [number, number, number] }) {
  const blades = useMemo(() => {
    const r = rng(3)
    return Array.from({ length: 9 }, () => ({ x: (r() - 0.5) * 0.14, z: (r() - 0.5) * 0.14, h: 0.45 + r() * 0.4, ry: r() * 3, rz: (r() - 0.5) * 0.25 }))
  }, [])
  const blade = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(-0.03, 0)
    s.quadraticCurveTo(-0.04, 0.6, 0, 1)
    s.quadraticCurveTo(0.04, 0.6, 0.03, 0)
    return new THREE.ShapeGeometry(s, 6)
  }, [])
  const bladeMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#4b6b3a', roughness: 0.5, side: THREE.DoubleSide }), [])
  return (
    <group position={position}>
      <mesh geometry={lathe([0, 0, 0.12, 0, 0.15, 0.22, 0.16, 0.24])} material={mat.terracotta()} castShadow receiveShadow />
      {blades.map((b, i) => (
        <mesh key={i} geometry={blade} material={bladeMat} position={[b.x, 0.2, b.z]} rotation={[0, b.ry, b.rz]} scale={[1, b.h, 1]} castShadow />
      ))}
    </group>
  )
}
