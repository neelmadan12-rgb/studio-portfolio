/**
 * Room layout — one place for every position in the studio (metres; y is up, the open side faces +z).
 * Move furniture here and the camera, hotspots and Marshal’s walking spots follow.
 */
import type { RoomObjectId } from '../data/categories'

export type V3 = [number, number, number]

export const ROOM = { w: 10, d: 8, h: 4.2, x0: -5, x1: 5, z0: -4, z1: 4 }

export const FURNITURE = {
  cupboard: { x: -3.55, w: 1.5, h: 2.45, d: 0.62 },
  credenza: { x0: -2.4, x1: 0.6, h: 0.94, d: 0.55, legs: 0.22 },
  alcove: { x: 2.65, w: 2.6, spring: 2.55, depth: 0.45 },
  window: { z: 0.6, w: 1.6, y0: 0.85, spring: 2.45 },
  table: { x: 0.3, z: -0.15, w: 2.5, d: 1.15, h: 0.78 },
  rug: { x: 1.45, z: 1.75, w: 2.3, d: 1.5, rot: 0.06 },
  moodha: { x: -1.45, z: 0.15 },
  urli: { x: -4.15, z: 2.45 },
}

/** Hotspot (the numbered button) position and camera framing for each interactive object */
export const OBJECTS: Record<RoomObjectId, { hotspot: V3; cam: V3; look: V3; marshal: { pos: [number, number]; pose: 'sit' | 'lie' | 'stand' } }> = {
  'plan-drawer': { hotspot: [-2.12, 0.83, -3.38], cam: [0.9, 2.25, 0.4], look: [-1.3, 0.55, -3.3], marshal: { pos: [-0.05, -2.75], pose: 'sit' } },
  'middle-drawer': { hotspot: [-1.72, 0.625, -3.38], cam: [0.9, 2.1, 0.4], look: [-1.3, 0.45, -3.3], marshal: { pos: [-0.05, -2.75], pose: 'sit' } },
  'deep-drawer': { hotspot: [-1.32, 0.38, -3.38], cam: [0.9, 2.0, 0.4], look: [-1.3, 0.35, -3.3], marshal: { pos: [-0.05, -2.75], pose: 'sit' } },
  cupboard: { hotspot: [-3.55, 1.55, -3.3], cam: [-0.9, 2.3, 1.6], look: [-3.5, 1.2, -3.5], marshal: { pos: [-2.4, -2.7], pose: 'sit' } },
  'cine-camera': { hotspot: [2.25, 1.85, -4.0], cam: [3.4, 2.4, -0.4], look: [2.4, 1.6, -4.1], marshal: { pos: [1.25, -3.05], pose: 'sit' } },
  wall: { hotspot: [-0.9, 3.15, -3.9], cam: [0.6, 2.4, 2.2], look: [-0.9, 2.2, -4], marshal: { pos: [0.95, -2.85], pose: 'sit' } },
  sketchbook: { hotspot: [-0.35, 0.95, 0.05], cam: [1.1, 2.4, 2.3], look: [-0.2, 0.8, -0.1], marshal: { pos: [-0.75, 1.0], pose: 'sit' } },
  laptop: { hotspot: [0.95, 1.12, -0.3], cam: [2.3, 1.95, 2.0], look: [0.85, 0.95, -0.3], marshal: { pos: [1.75, 1.0], pose: 'sit' } },
}

export const CAMERA = {
  desktop: { pos: [7.9, 5.3, 10.6] as V3, look: [-0.55, 1.15, -1.0] as V3, fov: 30 },
  portrait: { pos: [6.6, 7.4, 14.6] as V3, look: [-0.4, 1.0, -0.8] as V3, fov: 46 },
  work: { pos: [4.2, 3.2, 5.2] as V3, look: [-1.0, 1.0, -3.0] as V3 },
}

export const MARSHAL_SPOTS = {
  rug: [1.5, 1.75] as [number, number],
  sleep: [-1.2, 1.05] as [number, number],
  window: [-3.7, 0.75] as [number, number],
  palm: [-3.4, -1.3] as [number, number],
  shelf: [2.3, -2.9] as [number, number],
}
