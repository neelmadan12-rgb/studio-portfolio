import * as THREE from 'three'
import { carvedTexture, floorTexture, plasterTexture, woodTexture } from './textures'

const m = new Map<string, THREE.Material>()
function memo<T extends THREE.Material>(k: string, make: () => T): T {
  if (!m.has(k)) m.set(k, make())
  return m.get(k) as T
}

export const mat = {
  plaster: () => memo('plaster', () => new THREE.MeshStandardMaterial({ map: plasterTexture(322, 24, 19), roughness: 0.9 })),
  plasterWarm: () =>
    memo('plasterWarm', () => new THREE.MeshStandardMaterial({ map: plasterTexture(332, 50, 30), roughness: 0.9 })),
  lacquer: () => memo('lacquer', () => new THREE.MeshPhysicalMaterial({ color: '#e8408f', roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15 })),
  ivory: () => memo('ivory', () => new THREE.MeshStandardMaterial({ color: '#3a1630', roughness: 0.8 })),
  floor: () => memo('floor', () => new THREE.MeshStandardMaterial({ map: floorTexture(), roughness: 0.32, metalness: 0.05 })),
  wood: (tone: 'sheesham' | 'teak' | 'pale' = 'sheesham') =>
    memo(`wood-${tone}`, () => new THREE.MeshStandardMaterial({ map: woodTexture(tone), roughness: 0.6 })),
  carved: (kind: 'apron' | 'panel' | 'band' | 'frame', tone: 'sheesham' | 'teak' | 'pale' = 'sheesham') =>
    memo(`carved-${kind}-${tone}`, () => {
      const map = carvedTexture(kind, tone)
      return new THREE.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 2.2, roughness: 0.58 })
    }),
  brass: () =>
    memo('brass', () => new THREE.MeshStandardMaterial({ color: '#e6ae45', metalness: 1, roughness: 0.22 })),
  brassDark: () =>
    memo('brassDark', () => new THREE.MeshStandardMaterial({ color: '#9c7436', metalness: 0.9, roughness: 0.4 })),
  terracotta: () => memo('terracotta', () => new THREE.MeshStandardMaterial({ color: '#b5603e', roughness: 0.9 })),
  ceramicIndigo: () =>
    memo('ceramicIndigo', () => new THREE.MeshStandardMaterial({ color: '#1d8fa3', roughness: 0.25 })),
  ceramicCream: () =>
    memo('ceramicCream', () => new THREE.MeshStandardMaterial({ color: '#ff9ad0', roughness: 0.3 })),
  ceramicOchre: () => memo('ceramicOchre', () => new THREE.MeshStandardMaterial({ color: '#c8963c', roughness: 0.45 })),
  leaf: () =>
    memo('leaf', () => new THREE.MeshStandardMaterial({ color: '#3f6b3a', roughness: 0.6, side: THREE.DoubleSide })),
  leafLight: () =>
    memo('leafLight', () => new THREE.MeshStandardMaterial({ color: '#5f8a45', roughness: 0.6, side: THREE.DoubleSide })),
  stem: () => memo('stem', () => new THREE.MeshStandardMaterial({ color: '#6b7a3a', roughness: 0.7 })),
  soil: () => memo('soil', () => new THREE.MeshStandardMaterial({ color: '#3b2a1e', roughness: 1 })),
  dark: () => memo('dark', () => new THREE.MeshStandardMaterial({ color: '#22201d', roughness: 0.5 })),
  steel: () =>
    memo('steel', () => new THREE.MeshStandardMaterial({ color: '#d4d6d8', metalness: 1, roughness: 0.22 })),
  paper: () => memo('paper', () => new THREE.MeshStandardMaterial({ color: '#f7f2e8', roughness: 0.9 })),
  cane: () => memo('cane', () => new THREE.MeshStandardMaterial({ color: '#c9a36b', roughness: 0.85 })),
}
