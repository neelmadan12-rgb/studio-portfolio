import { create } from 'zustand'
import type { RoomObjectId } from '../data/categories'

interface Line {
  text: string
  id: number
}

interface StudioState {
  hovered: RoomObjectId | null
  /** Object currently opened (drawer out, camera focused) */
  active: RoomObjectId | null
  /** True once the editorial overlay fully covers the room — lets us pause rendering */
  covered: boolean
  entered: boolean
  line: Line | null
  /** Incremented when the visitor clicks Marshal */
  petCount: number
  lastInteraction: number
  setHovered: (id: RoomObjectId | null) => void
  setActive: (id: RoomObjectId | null) => void
  setCovered: (v: boolean) => void
  setEntered: (v: boolean) => void
  say: (text: string) => void
  clearLine: () => void
  pet: () => void
  touch: () => void
}

let lineId = 0

export const useStudio = create<StudioState>((set) => ({
  hovered: null,
  active: null,
  covered: false,
  entered: false,
  line: null,
  petCount: 0,
  lastInteraction: performance.now(),
  setHovered: (hovered) => set({ hovered, lastInteraction: performance.now() }),
  setActive: (active) => set({ active, hovered: null, lastInteraction: performance.now() }),
  setCovered: (covered) => set({ covered }),
  setEntered: (entered) => set({ entered, lastInteraction: performance.now() }),
  say: (text) => set({ line: { text, id: ++lineId } }),
  clearLine: () => set({ line: null }),
  pet: () => set((s) => ({ petCount: s.petCount + 1, lastInteraction: performance.now() })),
  touch: () => set({ lastInteraction: performance.now() }),
}))

// Handy for debugging in the browser console during development
if (import.meta.env.DEV) (window as unknown as { __studio: typeof useStudio }).__studio = useStudio
