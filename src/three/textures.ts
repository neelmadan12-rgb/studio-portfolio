/**
 * Procedural textures, painted on <canvas> at runtime.
 * No downloaded image assets — everything in the room is generated here,
 * so the whole studio ships in a few kilobytes and stays easy to restyle.
 */
import * as THREE from 'three'

const cache = new Map<string, THREE.Texture>()

export function rng(seed: number) {
  let s = seed >>> 0 || 1
  return () => {
    s ^= s << 13
    s ^= s >>> 17
    s ^= s << 5
    return ((s >>> 0) % 100000) / 100000
  }
}

function canvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')!] as const
}

function toTexture(c: HTMLCanvasElement, opts: { repeat?: [number, number]; srgb?: boolean } = {}) {
  const t = new THREE.CanvasTexture(c)
  if (opts.srgb !== false) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  if (opts.repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(...opts.repeat)
  }
  t.needsUpdate = true
  return t
}

function memo(key: string, make: () => THREE.Texture) {
  if (!cache.has(key)) cache.set(key, make())
  return cache.get(key)!
}

/* ── Wood ─────────────────────────────────────────────── */
export const WOOD = {
  sheesham: ['#7a4a2a', '#5e3820', '#8f5a35'],
  teak: ['#a0703f', '#86592f', '#b5834e'],
  pale: ['#c49a6c', '#a98055', '#d4ad7f'],
} as const

function paintGrain(ctx: CanvasRenderingContext2D, w: number, h: number, tones: readonly string[], seed: number) {
  const r = rng(seed)
  ctx.fillStyle = tones[0]
  ctx.fillRect(0, 0, w, h)
  for (let i = 0; i < 140; i++) {
    const y = r() * h
    ctx.strokeStyle = r() > 0.5 ? tones[1] : tones[2]
    ctx.globalAlpha = 0.12 + r() * 0.25
    ctx.lineWidth = 0.6 + r() * 2.4
    ctx.beginPath()
    const amp = 2 + r() * 6
    const freq = 0.004 + r() * 0.01
    const ph = r() * 10
    for (let x = 0; x <= w; x += 8) ctx.lineTo(x, y + Math.sin(x * freq + ph) * amp + Math.sin(x * freq * 3.1) * amp * 0.3)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
}

export function woodTexture(tone: keyof typeof WOOD = 'sheesham', repeat: [number, number] = [1, 1]) {
  return memo(`wood-${tone}-${repeat}`, () => {
    const [c, ctx] = canvas(512, 512)
    paintGrain(ctx, 512, 512, WOOD[tone], 7)
    return toTexture(c, { repeat })
  })
}

/* ── Nakashi carving ──────────────────────────────────── */
type CarveKind = 'apron' | 'panel' | 'band' | 'frame'

function relief(ctx: CanvasRenderingContext2D, draw: (ctx: CanvasRenderingContext2D) => void) {
  // shadow pass, highlight pass, then face — fakes undercut relief in the colour map
  ctx.save()
  ctx.translate(2.2, 2.6)
  ctx.strokeStyle = ctx.fillStyle = 'rgba(25,12,4,0.75)'
  draw(ctx)
  ctx.restore()
  ctx.save()
  ctx.translate(-1, -1.2)
  ctx.strokeStyle = ctx.fillStyle = 'rgba(255,220,170,0.35)'
  draw(ctx)
  ctx.restore()
}

function beadRow(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number, r: number) {
  for (let x = x0 + r; x < x1; x += r * 2.6) {
    ctx.beginPath()
    ctx.ellipse(x, y, r, r * 0.8, 0, 0, Math.PI * 2)
    ctx.fill()
  }
}

function leaf(ctx: CanvasRenderingContext2D, x: number, y: number, len: number, ang: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(ang)
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.quadraticCurveTo(len * 0.5, -len * 0.38, len, 0)
  ctx.quadraticCurveTo(len * 0.5, len * 0.38, 0, 0)
  ctx.fill()
  ctx.restore()
}

function flower(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, petals = 8) {
  for (let i = 0; i < petals; i++) leaf(ctx, x, y, r, (i / petals) * Math.PI * 2)
  ctx.beginPath()
  ctx.arc(x, y, r * 0.28, 0, Math.PI * 2)
  ctx.fill()
}

function vine(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number, amp: number, period: number) {
  ctx.lineWidth = 3.2
  ctx.beginPath()
  for (let x = x0; x <= x1; x += 3) ctx.lineTo(x, y + Math.sin(((x - x0) / period) * Math.PI * 2) * amp)
  ctx.stroke()
  let k = 0
  for (let x = x0 + period / 4; x < x1; x += period / 2, k++) {
    const up = k % 2 === 0
    const yy = y + (up ? -amp : amp)
    flower(ctx, x, yy + (up ? -amp * 0.15 : amp * 0.15), amp * 0.55, 8)
    leaf(ctx, x - period * 0.22, y, amp * 0.9, up ? Math.PI * 0.75 : -Math.PI * 0.75)
    leaf(ctx, x + period * 0.22, y, amp * 0.9, up ? Math.PI * 0.25 + Math.PI : -Math.PI * 0.25 - Math.PI)
  }
}

export function carvedTexture(kind: CarveKind, tone: keyof typeof WOOD = 'sheesham') {
  return memo(`carve-${kind}-${tone}`, () => {
    const W = kind === 'apron' || kind === 'band' ? 1024 : 512
    const H = kind === 'apron' ? 160 : kind === 'band' ? 96 : 512
    const [c, ctx] = canvas(W, H)
    paintGrain(ctx, W, H, WOOD[tone], 3)
    const draw = (g: CanvasRenderingContext2D) => {
      g.lineCap = 'round'
      if (kind === 'apron') {
        g.lineWidth = 3
        g.strokeRect(6, 8, W - 12, H - 16)
        beadRow(g, 10, W - 10, 18, 4)
        beadRow(g, 10, W - 10, H - 18, 4)
        vine(g, 20, W - 20, H / 2, 30, 128)
      } else if (kind === 'band') {
        beadRow(g, 4, W - 4, 12, 3.5)
        beadRow(g, 4, W - 4, H - 12, 3.5)
        vine(g, 10, W - 10, H / 2, 18, 80)
      } else if (kind === 'frame') {
        g.lineWidth = 4
        g.strokeRect(14, 14, W - 28, H - 28)
        beadRow(g, 20, W - 20, 30, 5)
        beadRow(g, 20, W - 20, H - 30, 5)
        g.save()
        g.translate(W / 2, H / 2)
        g.rotate(Math.PI / 2)
        g.translate(-H / 2, -W / 2)
        beadRow(g, 20, H - 20, 30, 5)
        beadRow(g, 20, H - 20, W - 30, 5)
        g.restore()
      } else {
        // panel: double frame, central lotus medallion, corner leaves, vine fill
        g.lineWidth = 5
        g.strokeRect(18, 18, W - 36, H - 36)
        g.lineWidth = 2.5
        g.strokeRect(40, 40, W - 80, H - 80)
        beadRow(g, 24, W - 24, 29, 5)
        beadRow(g, 24, W - 24, H - 29, 5)
        const cx = W / 2
        const cy = H / 2
        g.lineWidth = 3
        g.beginPath()
        g.arc(cx, cy, 120, 0, Math.PI * 2)
        g.stroke()
        for (let i = 0; i < 16; i++) leaf(g, cx, cy, 100, (i / 16) * Math.PI * 2)
        flower(g, cx, cy, 44, 10)
        for (const [x, y, a] of [
          [52, 52, Math.PI / 4],
          [W - 52, 52, (Math.PI * 3) / 4],
          [52, H - 52, -Math.PI / 4],
          [W - 52, H - 52, (-Math.PI * 3) / 4],
        ] as const) {
          leaf(g, x, y, 60, a)
          leaf(g, x, y, 46, a + 0.5)
          leaf(g, x, y, 46, a - 0.5)
        }
      }
    }
    relief(ctx, draw)
    ctx.globalAlpha = 0.9
    ctx.strokeStyle = ctx.fillStyle = WOOD[tone][2]
    draw(ctx)
    ctx.globalAlpha = 1
    return toTexture(c)
  })
}

/* ── Jaali (pierced screen) alpha map ─────────────────── */
export function jaaliAlpha(cells = 6) {
  return memo(`jaali-${cells}`, () => {
    const S = 512
    const [c, ctx] = canvas(S, S)
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, S, S)
    ctx.fillStyle = '#000'
    const cs = S / cells
    for (let i = 0; i <= cells; i++)
      for (let j = 0; j <= cells; j++) {
        const x = i * cs
        const y = j * cs
        // eight-point star hole
        const r = cs * 0.34
        ctx.save()
        ctx.translate(x + cs / 2, y + cs / 2)
        ctx.beginPath()
        for (let k = 0; k < 16; k++) {
          const a = (k / 16) * Math.PI * 2 + Math.PI / 16
          const rr = k % 2 === 0 ? r : r * 0.66
          ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr)
        }
        ctx.closePath()
        ctx.fill()
        ctx.restore()
        // small diamond between stars
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(Math.PI / 4)
        ctx.fillRect(-cs * 0.09, -cs * 0.09, cs * 0.18, cs * 0.18)
        ctx.restore()
      }
    const t = toTexture(c, { srgb: false })
    return t
  })
}

/* ── Floor: pale Kota-stone slabs ─────────────────────── */
export function floorTexture() {
  return memo('floor', () => {
    const S = 1024
    const [c, ctx] = canvas(S, S)
    const r = rng(11)
    const tiles = 4
    const ts = S / tiles
    for (let i = 0; i < tiles; i++)
      for (let j = 0; j < tiles; j++) {
        const l = 86 + r() * 3
        ctx.fillStyle = `hsl(${36 + r() * 6}, ${16 + r() * 6}%, ${l}%)`
        ctx.fillRect(i * ts, j * ts, ts, ts)
        for (let k = 0; k < 60; k++) {
          ctx.fillStyle = `hsla(${30 + r() * 20}, 18%, ${l - 6 + r() * 10}%, ${0.05 + r() * 0.08})`
          ctx.beginPath()
          ctx.ellipse(i * ts + r() * ts, j * ts + r() * ts, 8 + r() * 50, 4 + r() * 18, r() * 3, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    ctx.strokeStyle = 'rgba(120,100,80,0.35)'
    ctx.lineWidth = 2
    for (let i = 0; i <= tiles; i++) {
      ctx.beginPath()
      ctx.moveTo(i * ts, 0)
      ctx.lineTo(i * ts, S)
      ctx.moveTo(0, i * ts)
      ctx.lineTo(S, i * ts)
      ctx.stroke()
    }
    return toTexture(c, { repeat: [2.5, 2] })
  })
}

/* ── Lime plaster wall (subtle) ───────────────────────── */
export function plasterTexture(hue = 40, sat = 30, light = 95) {
  return memo(`plaster-${hue}-${sat}-${light}`, () => {
    const S = 512
    const [c, ctx] = canvas(S, S)
    const r = rng(5)
    ctx.fillStyle = `hsl(${hue}, ${sat}%, ${light}%)`
    ctx.fillRect(0, 0, S, S)
    for (let k = 0; k < 900; k++) {
      ctx.fillStyle = `hsla(${hue - 5 + r() * 10}, ${sat}%, ${light - 6 + r() * 8}%, ${0.04 + r() * 0.05})`
      ctx.beginPath()
      ctx.ellipse(r() * S, r() * S, 4 + r() * 40, 3 + r() * 20, r() * 3, 0, Math.PI * 2)
      ctx.fill()
    }
    return toTexture(c, { repeat: [3, 2] })
  })
}

/* ── Dhurrie rug ──────────────────────────────────────── */
export function dhurrieTexture() {
  return memo('dhurrie', () => {
    const W = 1024
    const H = 680
    const F = 34 // fringe
    const [c, ctx] = canvas(W, H)
    const ivory = '#efe4cf'
    const indigo = '#33406b'
    const rust = '#a9472b'
    const ochre = '#c8963c'
    // fringe
    ctx.strokeStyle = '#e8dcc2'
    ctx.lineWidth = 3
    for (let y = 8; y < H - 8; y += 7) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(F, y + 2)
      ctx.moveTo(W - F, y)
      ctx.lineTo(W, y + 2)
      ctx.stroke()
    }
    const x0 = F
    const x1 = W - F
    const w = x1 - x0
    ctx.fillStyle = ivory
    ctx.fillRect(x0, 0, w, H)
    // outer border bands
    const band = (inset: number, size: number, col: string) => {
      ctx.fillStyle = col
      ctx.fillRect(x0 + inset, inset, w - inset * 2, size)
      ctx.fillRect(x0 + inset, H - inset - size, w - inset * 2, size)
      ctx.fillRect(x0 + inset, inset, size, H - inset * 2)
      ctx.fillRect(x1 - inset - size, inset, size, H - inset * 2)
    }
    band(0, 22, indigo)
    band(30, 8, rust)
    // zig-zag border
    ctx.fillStyle = ochre
    const zig = (y: number, flip: boolean) => {
      for (let x = x0 + 50; x < x1 - 60; x += 28) {
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(x + 14, y + (flip ? -14 : 14))
        ctx.lineTo(x + 28, y)
        ctx.fill()
      }
    }
    zig(46, false)
    zig(H - 46, true)
    band(66, 6, indigo)
    // field: ivory with rows of stepped lozenges
    const fx0 = x0 + 90
    const fx1 = x1 - 90
    const fy0 = 90
    const fy1 = H - 90
    ctx.fillStyle = '#e9dcc1'
    ctx.fillRect(fx0, fy0, fx1 - fx0, fy1 - fy0)
    const loz = (cx: number, cy: number, s: number, cols: string[]) => {
      cols.forEach((col, i) => {
        const k = s * (1 - i / cols.length)
        ctx.fillStyle = col
        ctx.beginPath()
        ctx.moveTo(cx, cy - k)
        ctx.lineTo(cx + k * 1.25, cy)
        ctx.lineTo(cx, cy + k)
        ctx.lineTo(cx - k * 1.25, cy)
        ctx.fill()
      })
    }
    const cy = H / 2
    loz((fx0 + fx1) / 2, cy, 150, [indigo, ivory, rust, ivory, ochre, indigo])
    for (const dx of [-1, 1]) {
      loz((fx0 + fx1) / 2 + dx * 270, cy, 90, [rust, ivory, indigo, ochre])
      loz((fx0 + fx1) / 2 + dx * 270, cy - 160, 26, [indigo, ochre])
      loz((fx0 + fx1) / 2 + dx * 270, cy + 160, 26, [indigo, ochre])
    }
    // weave texture
    ctx.globalAlpha = 0.08
    ctx.strokeStyle = '#000'
    ctx.lineWidth = 1
    for (let y = 0; y < H; y += 3) {
      ctx.beginPath()
      ctx.moveTo(x0, y)
      ctx.lineTo(x1, y)
      ctx.stroke()
    }
    ctx.globalAlpha = 1
    return toTexture(c)
  })
}

/* ── Artworks for the wall ─────────────────────────────── */
export function miniatureBotanical(seed = 1) {
  return memo(`mini-${seed}`, () => {
    const W = 360
    const H = 480
    const [c, ctx] = canvas(W, H)
    const r = rng(seed * 17)
    ctx.fillStyle = '#a63c26'
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = '#e8c56a'
    ctx.fillRect(10, 10, W - 20, H - 20)
    // small repeating border flowers
    ctx.fillStyle = '#a63c26'
    for (let x = 22; x < W - 10; x += 22) {
      flower(ctx, x, 24, 6, 6)
      flower(ctx, x, H - 24, 6, 6)
    }
    ctx.fillStyle = '#eef0dc'
    // arched field
    const ax = 40
    const aw = W - 80
    const top = 60
    const bottom = H - 50
    ctx.beginPath()
    ctx.moveTo(ax, bottom)
    ctx.lineTo(ax, top + aw / 2)
    ctx.arc(ax + aw / 2, top + aw / 2, aw / 2, Math.PI, 0)
    ctx.lineTo(ax + aw, bottom)
    ctx.closePath()
    ctx.fillStyle = seed % 2 ? '#dfe6c9' : '#efe0bf'
    ctx.fill()
    ctx.save()
    ctx.clip()
    // ground
    ctx.fillStyle = '#7f8f4a'
    ctx.fillRect(ax, bottom - 40, aw, 40)
    // tree / plant
    const cx = W / 2
    ctx.strokeStyle = '#5b3a1e'
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.moveTo(cx, bottom - 30)
    ctx.bezierCurveTo(cx - 10, bottom - 120, cx + 12, bottom - 200, cx, top + 80)
    ctx.stroke()
    for (let i = 0; i < 70; i++) {
      const t = r()
      const y = bottom - 60 - t * (bottom - top - 140)
      const side = r() > 0.5 ? 1 : -1
      ctx.fillStyle = ['#3e6b3a', '#56803f', '#2f5531', '#6d8f45'][Math.floor(r() * 4)]
      leaf(ctx, cx + side * r() * 8, y, 26 + r() * 30, side > 0 ? -0.6 + r() * 0.9 : Math.PI + 0.6 - r() * 0.9)
    }
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = r() > 0.5 ? '#c2452d' : '#e9b03b'
      flower(ctx, cx - 70 + r() * 140, top + 90 + r() * (bottom - top - 200), 7, 6)
    }
    // two little birds
    ctx.fillStyle = '#2f3e6b'
    for (const [bx, by] of [
      [cx - 52, top + 140],
      [cx + 46, top + 200],
    ]) {
      ctx.beginPath()
      ctx.ellipse(bx, by, 10, 6, -0.2, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
    return toTexture(c)
  })
}

export function blockPrint(seed = 1, ink = '#a9472b', ink2 = '#33406b', ground = '#f2e9d6') {
  return memo(`block-${seed}-${ink}`, () => {
    const S = 384
    const [c, ctx] = canvas(S, S)
    ctx.fillStyle = ground
    ctx.fillRect(0, 0, S, S)
    for (let y = 0; y < S + 40; y += 48)
      for (let x = (y / 48) % 2 ? 24 : 0; x < S + 40; x += 48) {
        ctx.fillStyle = ink
        flower(ctx, x, y, 12, 6)
        ctx.fillStyle = ink2
        ctx.beginPath()
        ctx.arc(x, y, 3, 0, Math.PI * 2)
        ctx.fill()
      }
    ctx.fillStyle = ink2
    ctx.fillRect(0, 0, S, 16)
    ctx.fillRect(0, S - 16, S, 16)
    return toTexture(c)
  })
}

/** A deliberately labelled placeholder photograph */
export function photoPlaceholder(seed: number, label = 'PHOTO', w = 400, h = 500) {
  return memo(`photo-${seed}-${label}-${w}x${h}`, () => {
    const [c, ctx] = canvas(w, h)
    const r = rng(seed * 31 + 7)
    const palettes = [
      ['#d9c8ad', '#a4472a', '#2a160e'],
      ['#cfd3c4', '#5e6b3a', '#1f2a1c'],
      ['#d7d2c8', '#3d4f7c', '#141a2b'],
      ['#e7d6b8', '#b8862b', '#3a2a14'],
    ]
    const [bg, mid, dark] = palettes[seed % palettes.length]
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)
    // soft abstract composition: arch + sun disc + figure-ish column
    ctx.fillStyle = mid
    ctx.globalAlpha = 0.85
    const aw = w * (0.4 + r() * 0.2)
    const ax = w * (0.1 + r() * 0.4)
    ctx.beginPath()
    ctx.moveTo(ax, h)
    ctx.lineTo(ax, h * 0.45)
    ctx.arc(ax + aw / 2, h * 0.45, aw / 2, Math.PI, 0)
    ctx.lineTo(ax + aw, h)
    ctx.fill()
    ctx.fillStyle = dark
    ctx.globalAlpha = 0.7
    ctx.beginPath()
    ctx.arc(w * (0.2 + r() * 0.6), h * (0.18 + r() * 0.15), w * 0.09, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = 1
    // grain
    for (let i = 0; i < 2500; i++) {
      ctx.fillStyle = `rgba(0,0,0,${r() * 0.06})`
      ctx.fillRect(r() * w, r() * h, 1.5, 1.5)
    }
    ctx.fillStyle = 'rgba(255,255,255,0.85)'
    ctx.fillRect(12, h - 40, w - 24, 28)
    ctx.fillStyle = '#222'
    ctx.font = `600 ${Math.round(w / 26)}px system-ui, sans-serif`
    ctx.fillText(`${label} · PLACEHOLDER`, 20, h - 20)
    return toTexture(c)
  })
}

export function bookSpine(seed: number) {
  return memo(`spine-${seed}`, () => {
    const [c, ctx] = canvas(64, 256)
    const r = rng(seed * 3 + 1)
    const cols = ['#a9472b', '#33406b', '#5e6b3a', '#c8963c', '#e9dfcb', '#2b2420', '#8c3b2e', '#6d7f8f']
    ctx.fillStyle = cols[Math.floor(r() * cols.length)]
    ctx.fillRect(0, 0, 64, 256)
    ctx.fillStyle = 'rgba(214,176,92,0.85)'
    ctx.fillRect(0, 24, 64, 4)
    ctx.fillRect(0, 226, 64, 4)
    for (let i = 0; i < 4; i++) ctx.fillRect(20, 70 + i * 22, 24 * (0.4 + r() * 0.6), 6)
    return toTexture(c)
  })
}

export function sketchPage() {
  return memo('sketch', () => {
    const W = 768
    const H = 512
    const [c, ctx] = canvas(W, H)
    ctx.fillStyle = '#f7f1e3'
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = 'rgba(0,0,0,0.12)'
    ctx.fillRect(W / 2 - 2, 0, 4, H)
    ctx.strokeStyle = '#3b3530'
    ctx.lineCap = 'round'
    const r = rng(4)
    // left page: loose dog sketch (Marshal)
    ctx.lineWidth = 2.4
    ctx.beginPath()
    ctx.ellipse(190, 290, 110, 60, 0, Math.PI * 1.05, Math.PI * 2.1)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(300, 210, 42, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(330, 220)
    ctx.quadraticCurveTo(370, 228, 368, 246)
    ctx.quadraticCurveTo(350, 252, 320, 244)
    ctx.stroke()
    ctx.beginPath()
    ctx.ellipse(280, 230, 14, 34, 0.3, 0, Math.PI * 2)
    ctx.stroke()
    for (const x of [140, 170, 240, 262]) {
      ctx.beginPath()
      ctx.moveTo(x, 320)
      ctx.lineTo(x + 4, 400)
      ctx.stroke()
    }
    ctx.beginPath()
    ctx.moveTo(82, 280)
    ctx.quadraticCurveTo(40, 240, 60, 200)
    ctx.stroke()
    ctx.fillStyle = '#3b3530'
    ctx.font = 'italic 26px Georgia, serif'
    ctx.fillText('M.', 70, 90)
    ctx.font = '18px Georgia, serif'
    ctx.fillText('about me →', 70, 460)
    // right page: notes + swatches
    ctx.font = 'italic 30px Georgia, serif'
    ctx.fillText('ideas, loosely', 430, 90)
    ctx.lineWidth = 1.5
    for (let i = 0; i < 7; i++) {
      ctx.beginPath()
      ctx.moveTo(430, 140 + i * 30)
      ctx.lineTo(430 + 180 + r() * 120, 140 + i * 30)
      ctx.stroke()
    }
    ;['#a9472b', '#33406b', '#c8963c', '#5e6b3a'].forEach((col, i) => {
      ctx.fillStyle = col
      ctx.fillRect(430 + i * 62, 380, 50, 50)
    })
    return toTexture(c)
  })
}

export function laptopScreen() {
  return memo('laptop', () => {
    const W = 640
    const H = 400
    const [c, ctx] = canvas(W, H)
    ctx.fillStyle = '#f4efe6'
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = '#e6ddcd'
    ctx.fillRect(0, 0, W, 28)
    ;['#d0603a', '#c8963c', '#5e6b3a'].forEach((col, i) => {
      ctx.fillStyle = col
      ctx.beginPath()
      ctx.arc(18 + i * 18, 14, 5, 0, Math.PI * 2)
      ctx.fill()
    })
    ctx.fillStyle = '#1c1a16'
    ctx.font = 'italic 58px Georgia, serif'
    ctx.fillText('Let’s talk.', 48, 160)
    ctx.font = '22px system-ui, sans-serif'
    ctx.fillStyle = '#6b6252'
    ctx.fillText('New message', 50, 214)
    ctx.fillStyle = '#d6cdbd'
    for (let i = 0; i < 3; i++) ctx.fillRect(50, 240 + i * 34, 420 - i * 90, 12)
    ctx.fillStyle = '#a4472a'
    ctx.fillRect(50, 340, 120, 34)
    ctx.fillStyle = '#fff'
    ctx.font = '600 16px system-ui, sans-serif'
    ctx.fillText('SEND', 86, 363)
    return toTexture(c)
  })
}

export function printsTexture(seed: number) {
  // contents of an open drawer: a stack of prints / layouts
  return memo(`prints-${seed}`, () => {
    const W = 512
    const H = 256
    const [c, ctx] = canvas(W, H)
    const r = rng(seed)
    ctx.fillStyle = '#efe7d8'
    ctx.fillRect(0, 0, W, H)
    for (let i = 0; i < 6; i++) {
      ctx.save()
      ctx.translate(40 + r() * (W - 120), 30 + r() * (H - 120))
      ctx.rotate((r() - 0.5) * 0.3)
      ctx.fillStyle = '#fbf8f2'
      ctx.shadowColor = 'rgba(0,0,0,0.25)'
      ctx.shadowBlur = 6
      ctx.fillRect(0, 0, 120, 150)
      ctx.shadowBlur = 0
      ctx.fillStyle = ['#a4472a', '#33406b', '#c8963c', '#5e6b3a'][i % 4]
      ctx.fillRect(10, 10, 100, 80)
      ctx.fillStyle = '#ccc'
      ctx.fillRect(10, 100, 70, 6)
      ctx.fillRect(10, 112, 90, 6)
      ctx.restore()
    }
    return toTexture(c)
  })
}

export function solidCanvasTexture(color: string) {
  return memo(`solid-${color}`, () => {
    const [c, ctx] = canvas(4, 4)
    ctx.fillStyle = color
    ctx.fillRect(0, 0, 4, 4)
    return toTexture(c)
  })
}
