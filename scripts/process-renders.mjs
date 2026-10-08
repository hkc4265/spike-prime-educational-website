// Builds the hero images from Studio exports.
//
// Every export in renders-src2/ must share ONE camera and canvas size. From them:
//   full.webp      the full robot in colour
//   <key>.webp     the full robot as a pale gray "ghost" with <key>'s own render in colour on top
//   src/layout.json  dot position for each part (a pixel of the part that is really visible in the
//                    full render, nearest the part's centre) and auto-placed label slots
//
// Usage: node scripts/process-renders.mjs
import sharp from 'sharp'
import { mkdirSync, writeFileSync } from 'node:fs'

const SRC = 'renders-src2'
const OUT = 'public/model'
const GHOST_ALPHA = 0.6 // how visible the ghosted rest of the robot is
const GHOST_LIFT = 0.3 // 0 = keep gray as is, 1 = pure white
const ALPHA_MIN = 200 // "solid" pixel (ignores the soft ground shadow)
const COLOR_TOL = 48 // part pixel counts as visible if the full render shows ~ the same colour there

// key -> source file
const parts = {
  hub: 'hub.png',
  wheels: 'wheels.png',
  ultrasonic: 'ultrasonic sensor.png',
  light: 'light sensors.png',
  touch: 'touch sensor.png',
  frame: 'cage.png',
  wiring: 'wiring.png',
}

// Where the image sits in the stage (CSS: 16:10 stage, img max-width 56%, max-height 100%).
const STAGE_RATIO = 16 / 10
const IMG_MAX_W = 0.56

// The soft ground shadow is cut off at the canvas edge, which would show as a box on the page.
// Fade only the non-solid (shadow) pixels to nothing over the outer FEATHER of the canvas.
const FEATHER = 0.14
const read = async (file) => {
  const { data, info } = await sharp(`${SRC}/${file}`).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: W, height: H } = info
  const f = FEATHER * Math.min(W, H)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4 + 3
      if (data[i] >= ALPHA_MIN) continue
      const t = Math.min(1, Math.min(x, y, W - 1 - x, H - 1 - y) / f)
      data[i] = data[i] * (t * t * (3 - 2 * t))
    }
  }
  return { data, w: W, h: H }
}
const rawOpts = (img) => ({ raw: { width: img.w, height: img.h, channels: 4 } })

const full = await read('full.png')
const { w, h } = full
for (const f of Object.values(parts)) {
  const p = await read(f)
  if (p.w !== w || p.h !== h) throw new Error(`${f} is ${p.w}x${p.h}, full.png is ${w}x${h}: re-export at one size`)
}

// Image box inside the stage, in % of the stage (for converting pixel -> stage coordinates).
const imgW = IMG_MAX_W
const imgH = Math.min(1, (IMG_MAX_W * STAGE_RATIO * h) / w) // fraction of stage height
const box = { x: ((1 - imgW) / 2) * 100, y: ((1 - imgH) / 2) * 100, w: imgW * 100, h: imgH * 100 }

// Ghost: grayscale, lifted toward white, faded.
const ghost = Buffer.alloc(full.data.length)
for (let i = 0; i < full.data.length; i += 4) {
  const r = full.data[i], g = full.data[i + 1], b = full.data[i + 2], a = full.data[i + 3]
  let gray = 0.299 * r + 0.587 * g + 0.114 * b
  gray = gray + (255 - gray) * GHOST_LIFT
  ghost[i] = ghost[i + 1] = ghost[i + 2] = gray
  ghost[i + 3] = a * GHOST_ALPHA
}

mkdirSync(OUT, { recursive: true })
const webp = { quality: 92, alphaQuality: 100 }
await sharp(full.data, rawOpts(full)).webp(webp).toFile(`${OUT}/full.webp`)

const layout = {}
for (const [key, file] of Object.entries(parts)) {
  const p = await read(file)

  // composite: ghost, then the part in colour
  await sharp(ghost, rawOpts(full))
    .composite([{ input: p.data, ...rawOpts(p) }])
    .webp(webp)
    .toFile(`${OUT}/${key}.webp`)

  // dot: among solid part pixels that are visible in the full render, nearest the centroid
  const vis = []
  let sx = 0, sy = 0
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4
      if (p.data[i + 3] < ALPHA_MIN || full.data[i + 3] < ALPHA_MIN) continue
      const d = Math.abs(p.data[i] - full.data[i]) + Math.abs(p.data[i + 1] - full.data[i + 1]) + Math.abs(p.data[i + 2] - full.data[i + 2])
      if (d <= COLOR_TOL) {
        vis.push([x, y])
        sx += x
        sy += y
      }
    }
  }
  if (!vis.length) {
    console.warn(`${key}: no visible pixels in the full render (fully hidden?). Place its dot by hand.`)
    layout[key] = { dx: 50, dy: 50, visible: 0 }
    continue
  }
  const cx = sx / vis.length, cy = sy / vis.length
  let best = vis[0], bd = Infinity
  for (const [x, y] of vis) {
    const d = (x - cx) ** 2 + (y - cy) ** 2
    if (d < bd) { bd = d; best = [x, y] }
  }
  const dx = box.x + (best[0] / w) * box.w
  const dy = box.y + (best[1] / h) * box.h
  layout[key] = { dx: +dx.toFixed(1), dy: +dy.toFixed(1), visible: vis.length }
  console.log(key.padEnd(11), `dot ${dx.toFixed(1)}, ${dy.toFixed(1)}   visible px ${vis.length}`)
}

// Label slots: parts left of centre get left labels, the rest right; each side is ordered by dot height so
// leader lines don't cross, then spread evenly over the stage height.
const keys = Object.keys(layout)
for (const side of ['left', 'right']) {
  const group = keys
    .filter((k) => (layout[k].dx < 50 ? 'left' : 'right') === side)
    .sort((a, b) => layout[a].dy - layout[b].dy)
  const top = 16, bottom = 84
  group.forEach((k, i) => {
    layout[k].side = side
    layout[k].ly = group.length === 1 ? 50 : +(top + ((bottom - top) * i) / (group.length - 1)).toFixed(1)
    layout[k].lx = side === 'left' ? 20 : 80
  })
}

writeFileSync('src/layout.json', JSON.stringify(layout, null, 2) + '\n')
console.log('wrote src/layout.json')
