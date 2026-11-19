// Builds the whole class as a slide deck (.pptx, which Google Slides opens: upload to Drive, then
// Open with > Google Slides). Every word comes from the site's own data files, so the deck and the
// site say the same thing: src/setup.js (wiring, hub steps), src/walkthroughs.js (click-throughs),
// src/challenges.js (the learn path) and src/rules.js.
//
// Usage: npm run slides   -> dist-slides/SPIKE-Sumo-Class.pptx
import pptxgen from 'pptxgenjs'
import sharp from 'sharp'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { unzipSync, zipSync } from 'fflate'
import { PORTS, PORT_CHECKS, RENAME_HUB, CLEAR, CLEAR_DONT } from '../src/setup.js'
import { WALKTHROUGHS } from '../src/walkthroughs.js'
import { BEFORE, CHALLENGES } from '../src/challenges.js'
import { LIMITS, START, WIN, PHASES, TOURNAMENT, CHECKLIST } from '../src/rules.js'

const OUT = 'dist-slides/SPIKE-Sumo-Class.pptx'
const SITE = 'spike-sumo-binder.netlify.app'

// The site's palette (src/styles.css), so the deck looks like the pages it goes with.
const K = {
  ink: '1C2124', ink2: '4A5258', ink3: '697178', rule: 'E2DFD3',
  teal: '00B6AE', tealDeep: '009093', tealDark: '094A58', tealText: '00787A', tealPale: 'BFE6E3',
  cream: 'FBFAF6', cream2: 'F4F1E8', paper: 'FFFFFF', white: 'FFFFFF',
}
const HEAD = 'Archivo'
const BODY = 'Archivo'
const MONO = 'JetBrains Mono'
// SPIKE's block palette, so a step's chip matches the category students click in the app.
const BLOCK = {
  events: ['Events', 'F5C402'], movement: ['Movement', 'FF4CCD'], moremovement: ['More Movement', 'FF4CCD'],
  control: ['Control', 'FFB515'], sensors: ['Sensors', '34CCF1'], operators: ['Operators', '00B94D'],
  variables: ['Variables', 'FF9835'], motors: ['Motors', '0090F5'],
}
const LEGEND = [
  ['motors', 'One motor at a time. We drive with Movement blocks instead.'],
  ['movement', 'Both wheels together: drive, turn, set speed.'],
  ['events', 'Start things: when program starts, broadcast a message.'],
  ['control', 'Wait, repeat, forever, and if blocks that make choices.'],
  ['sensors', 'Questions about the world: is something close? is it white?'],
  ['operators', 'Combine answers, like this or that.'],
  ['variables', 'Named boxes that hold a value.'],
]

// --- images -------------------------------------------------------------------------------------
// Google Slides cannot show SVG or WebP from a .pptx, so everything goes in as PNG or JPEG.
const cache = new Map()
async function img(path, { jpeg = false, density = 160 } = {}) {
  if (cache.has(path)) return cache.get(path)
  const src = path.startsWith('<svg') ? Buffer.from(path) : readFileSync(path.startsWith('public/') ? path : `public/${path}`)
  let s = sharp(src, path.endsWith('.svg') || path.startsWith('<svg') ? { density } : {})
  if (jpeg) s = s.flatten({ background: '#ffffff' }).jpeg({ quality: 86 })
  else s = s.png()
  const buf = await s.toBuffer()
  const meta = await sharp(buf).metadata()
  const out = { data: `image/${jpeg ? 'jpeg' : 'png'};base64,${buf.toString('base64')}`, w: meta.width, h: meta.height }
  cache.set(path, out)
  return out
}
// Fit an image inside a box, centered (or top-left when `align` says so).
function fit(im, box, align = 'center') {
  const s = Math.min(box.w / im.w, box.h / im.h)
  const w = im.w * s, h = im.h * s
  const x = align === 'left' ? box.x : box.x + (box.w - w) / 2
  const y = align === 'top' || align === 'left' ? box.y : box.y + (box.h - h) / 2
  return { x, y, w, h }
}

// The two legal first moves, drawn as on the Rules page (src/Rules.jsx).
const ringSvg = (move) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="480" height="480">
<defs><marker id="h" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#00B6AE"/></marker></defs>
<circle cx="120" cy="120" r="104" fill="#fff" stroke="#E2DFD3"/><circle cx="120" cy="120" r="97" fill="#1C2124"/>
<rect x="104" y="90" width="32" height="26" rx="4" fill="#00B6AE"/><rect x="104" y="124" width="32" height="26" rx="4" fill="#697178"/>
<path d="M112 90L120 82L128 90" fill="none" stroke="#00B6AE" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M112 150L120 158L128 150" fill="none" stroke="#697178" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
${move === 'arc'
    ? '<path d="M120 80C120 54 142 44 166 50" fill="none" stroke="#00B6AE" stroke-width="3" stroke-dasharray="6 5" stroke-linecap="round" marker-end="url(#h)"/>'
    : `<rect x="106" y="32" width="28" height="22" rx="4" fill="none" stroke="#00B6AE" stroke-width="2" stroke-dasharray="3 3"/>
<path d="M113 32L120 26L127 32" fill="none" stroke="#00B6AE" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M120 80L120 62" fill="none" stroke="#00B6AE" stroke-width="3" stroke-dasharray="6 5" stroke-linecap="round" marker-end="url(#h)"/>
<path d="M141 30A15 15 0 0 1 141 60" fill="none" stroke="#00B6AE" stroke-width="3" stroke-dasharray="6 5" stroke-linecap="round" marker-end="url(#h)"/>`}
</svg>`

// --- deck ---------------------------------------------------------------------------------------
const pres = new pptxgen()
pres.layout = 'LAYOUT_WIDE' // 13.333 x 7.5 in
pres.title = 'SPIKE Prime Sumo Class'
pres.subject = 'Wiring, connecting, the coding challenges and the rules'
pres.author = 'Secret City Wildbots'
pres.theme = { headFontFace: HEAD, bodyFontFace: BODY }
const W = 13.333
const M = 0.6 // side margin
const CW = W - 2 * M // content width
const TOP = 1.45 // content starts under the title

pres.defineSlideMaster({
  title: 'TITLE',
  background: { color: K.tealDark },
  objects: [
    { placeholder: { options: { name: 'title', type: 'title', x: M, y: 2.0, w: 7.2, h: 2.0, fontFace: HEAD, fontSize: 54, bold: true, italic: true, color: K.white, align: 'left', valign: 'bottom', margin: 0 }, text: '' } },
    { placeholder: { options: { name: 'body', type: 'body', x: M, y: 4.2, w: 6.8, h: 1.4, fontFace: BODY, fontSize: 20, color: K.tealPale, align: 'left', valign: 'top', margin: 0 }, text: '' } },
  ],
})
pres.defineSlideMaster({
  title: 'SECTION',
  background: { color: K.tealDark },
  objects: [
    { placeholder: { options: { name: 'title', type: 'title', x: M, y: 2.2, w: CW, h: 1.4, fontFace: HEAD, fontSize: 44, bold: true, color: K.white, align: 'left', valign: 'bottom', margin: 0 }, text: '' } },
    { placeholder: { options: { name: 'body', type: 'body', x: M, y: 3.8, w: 9.5, h: 1.6, fontFace: BODY, fontSize: 20, color: K.tealPale, align: 'left', valign: 'top', margin: 0 }, text: '' } },
  ],
  slideNumber: { x: 12.1, y: 6.95, w: 0.6, h: 0.3, fontFace: MONO, fontSize: 10, color: K.tealPale, align: 'right' },
})
pres.defineSlideMaster({
  title: 'CONTENT',
  background: { color: K.cream },
  objects: [
    { placeholder: { options: { name: 'title', type: 'title', x: M, y: 0.4, w: CW, h: 0.85, fontFace: HEAD, fontSize: 34, bold: true, color: K.ink, align: 'left', valign: 'middle', margin: 0 }, text: '' } },
    { text: { text: 'SPIKE Prime Sumo Class', options: { x: M, y: 6.95, w: 5, h: 0.3, fontFace: BODY, fontSize: 10, color: K.ink3, margin: 0 } } },
  ],
  slideNumber: { x: 12.1, y: 6.95, w: 0.6, h: 0.3, fontFace: MONO, fontSize: 10, color: K.ink3, align: 'right' },
})

let section = ''
const addSection = (title) => { section = title; pres.addSection({ title }) }
const slide = (master) => pres.addSlide({ masterName: master, sectionTitle: section })
const T = (s, text, o) => s.addText(text, { isTextBox: true, margin: 0, fontFace: BODY, color: K.ink, valign: 'top', ...o })
const card = (s, x, y, w, h, fill = K.paper) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: fill }, line: { color: fill } })
// the site's motif: a dark teal tile with a letter or number in mono type
const badge = (s, x, y, label, size = 0.5, fontSize = 22) => {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: size, h: size, rectRadius: 0.08, fill: { color: K.tealDark }, line: { color: K.tealDark } })
  T(s, String(label), { x, y, w: size, h: size, fontFace: MONO, fontSize, bold: true, color: K.white, align: 'center', valign: 'middle' })
}
const sectionSlide = (title, body) => { const s = slide('SECTION'); s.addText(title, { placeholder: 'title' }); if (body) s.addText(body, { placeholder: 'body' }); return s }
const contentSlide = (title) => { const s = slide('CONTENT'); s.addText(title, { placeholder: 'title' }); return s }
// bulleted or numbered list in one text box, one paragraph per item
const list = (items, o = {}) => items.map((t, i) => ({ text: t, options: { breakLine: i < items.length - 1, paraSpaceAfter: o.gap ?? 8, ...(o.numbered ? { bullet: { type: 'number' } } : { bullet: { indent: 18 } }) } }))

// --- title + overview ---------------------------------------------------------------------------
addSection('Start')
{
  const s = slide('TITLE')
  s.addText('Sumo Bot Class', { placeholder: 'title' })
  s.addText('SPIKE Prime: plug it in, connect it, code it, then put it in the ring.', { placeholder: 'body' })
  const full = await img('model/full.webp')
  s.addImage({ data: full.data, ...fit(full, { x: 7.4, y: 1.0, w: 5.5, h: 5.5 }), altText: 'The finished sumo robot' })
}
{
  const s = contentSlide('How the class goes')
  const steps = [
    ['1', 'Wiring', 'Plug every cable into the right port.'],
    ['2', 'Connect', 'Start a project in the SPIKE web app and connect by Bluetooth.'],
    ['3', 'Code', `${CHALLENGES.length} short challenges, one behavior at a time. Day 2: 1 to ${CHALLENGES.filter((c) => c.day === 2).length}.`],
    ['4', 'Compete', 'Follow the start rules and push the other robot out of the ring.'],
  ]
  const w = (CW - 3 * 0.3) / 4
  steps.forEach(([n, head, text], i) => {
    const x = M + i * (w + 0.3)
    card(s, x, TOP + 0.4, w, 3.6)
    badge(s, x + 0.35, TOP + 0.75, n, 0.7, 30)
    T(s, head, { x: x + 0.35, y: TOP + 1.75, w: w - 0.7, h: 0.5, fontFace: HEAD, fontSize: 24, bold: true })
    T(s, text, { x: x + 0.35, y: TOP + 2.35, w: w - 0.7, h: 1.5, fontSize: 16, color: K.ink2 })
  })
  T(s, `Everything here is also on the class website (${SITE}) and in the offline file SPIKE-Sumo-Class.html.`, { x: M, y: 5.9, w: CW, h: 0.4, fontSize: 14, color: K.ink3 })
}

// --- wiring -------------------------------------------------------------------------------------
addSection('Wiring')
sectionSlide('Plug in the wires', 'Six cables, six ports. Each device has one port, and the code only works if it is in the right one.')
{
  const s = contentSlide('Which cable goes where')
  const cw = (CW - 0.3) / 2, ch = 2.55
  for (const [i, p] of PORTS.entries()) {
    const x = M + (i % 2) * (cw + 0.3), y = TOP + Math.floor(i / 2) * (ch + 0.25)
    card(s, x, y, cw, ch)
    const im = await img(p.image)
    s.addImage({ data: im.data, ...fit(im, { x: x + 0.15, y: y + 0.2, w: 2.3, h: ch - 0.4 }), altText: `The robot with the ${p.name.toLowerCase()} highlighted` })
    const tx = x + 2.65, tw = cw - 2.85
    T(s, p.name, { x: tx, y: y + 0.2, w: tw, h: 0.4, fontFace: HEAD, fontSize: 18, bold: true })
    p.ports.forEach(([letter, what], k) => {
      badge(s, tx, y + 0.7 + k * 0.55, letter, 0.45, 20)
      T(s, what, { x: tx + 0.6, y: y + 0.7 + k * 0.55, w: tw - 0.6, h: 0.45, fontSize: 16, bold: true, valign: 'middle' })
    })
    T(s, p.note, { x: tx, y: y + 0.85 + p.ports.length * 0.55, w: tw, h: ch - 1.0 - p.ports.length * 0.55, fontSize: 12, color: K.ink2 })
  }
}
{
  const s = contentSlide('Before you start coding')
  PORT_CHECKS.forEach((t, i) => {
    const y = TOP + 0.3 + i * 1.35
    badge(s, M, y, i + 1, 0.6, 24)
    T(s, t, { x: M + 0.9, y, w: 6.9, h: 1.1, fontSize: 20, valign: 'middle' })
  })
  const hub = await img('model/hub.webp')
  s.addImage({ data: hub.data, ...fit(hub, { x: 8.6, y: TOP, w: 4.1, h: 5.2 }), altText: 'The hub with its ports' })
}

// --- connect ------------------------------------------------------------------------------------
addSection('Connect')
sectionSlide('Connect to the hub', 'Everything happens in Chrome at spike.legoeducation.com. Students connect by Bluetooth; the USB cable is the backup.')

// one slide per click: the screenshot with the button ringed, and the instruction beside it
async function walkthrough(id, title = WALKTHROUGHS[id].title) {
  const steps = WALKTHROUGHS[id].steps
  for (const [i, st] of steps.entries()) {
    const s = contentSlide(title)
    const box = { x: M, y: TOP, w: 8.4, h: 5.25 }
    if (st.img) {
      const im = await img(st.img, { jpeg: true })
      const at = fit(im, box)
      s.addImage({ data: im.data, ...at, altText: `SPIKE app: ${st.text}` })
      s.addShape(pres.shapes.RECTANGLE, { ...at, fill: { type: 'none' }, line: { color: K.rule, width: 0.75 } })
      if (st.ring) {
        const [rx, ry, rw, rh] = st.ring
        s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
          x: at.x + (rx / 100) * at.w, y: at.y + Math.max(0, ry / 100) * at.h, w: (rw / 100) * at.w, h: (rh / 100) * at.h,
          rectRadius: 0.06, fill: { type: 'none' }, line: { color: K.tealDeep, width: 3.5 }, objectName: 'Click here',
        })
      }
    } else {
      card(s, box.x, box.y, box.w, box.h, K.cream2)
      T(s, st.text, { x: box.x + 0.8, y: box.y + 1.2, w: box.w - 1.6, h: 2.4, fontFace: HEAD, fontSize: 26, bold: true, align: 'center', valign: 'middle' })
      T(s, 'This window comes from Chrome, not the SPIKE app, so there is no screenshot of it here.', { x: box.x + 0.8, y: box.y + 3.8, w: box.w - 1.6, h: 0.6, fontSize: 14, color: K.ink3, align: 'center' })
    }
    const px = M + 8.4 + 0.4, pw = W - M - px
    if (steps.length > 1) T(s, `Step ${i + 1} of ${steps.length}`, { x: px, y: TOP + 0.1, w: pw, h: 0.4, fontFace: MONO, fontSize: 14, bold: true, color: K.tealText })
    if (st.img) T(s, st.text, { x: px, y: TOP + 0.65, w: pw, h: 4.4, fontSize: 20 })
  }
}
await walkthrough('project')
await walkthrough('connect')
await walkthrough('usb', 'Backup: connect with the cable')
{
  const s = contentSlide('Name your robot and clear old programs')
  T(s, 'The hubs still hold programs from the last class. Give yours your team\'s name, then empty it so the only code on it is your own.', { x: M, y: TOP, w: 10, h: 0.8, fontSize: 18, color: K.ink2 })
  const steps = [...RENAME_HUB, ...CLEAR]
  const w = (CW - 3 * 0.25) / 4
  steps.forEach((t, i) => {
    const x = M + i * (w + 0.25), y = TOP + 1.1
    card(s, x, y, w, 3.4)
    badge(s, x + 0.3, y + 0.3, i + 1, 0.55, 24)
    T(s, t, { x: x + 0.3, y: y + 1.05, w: w - 0.6, h: 2.2, fontSize: 16 })
  })
  card(s, M, 6.0, CW, 0.65, K.cream2)
  T(s, CLEAR_DONT, { x: M + 0.3, y: 6.0, w: CW - 0.6, h: 0.65, fontSize: 16, bold: true, valign: 'middle' })
  s.addNotes('These screens only appear with a hub connected, so there are no screenshots of them yet.')
}
await walkthrough('download', 'Run without the cable')

// --- code ---------------------------------------------------------------------------------------
addSection('Code')
sectionSlide('Code a sumo bot', `${CHALLENGES.length} short challenges to work through in pairs, with the SPIKE app open. Each sensor gets a small program of its own first, then joins the match program.`)
{
  const s = contentSlide('Before you start')
  BEFORE.forEach((t, i) => {
    const y = TOP + 0.3 + i * 1.4
    badge(s, M, y, i + 1, 0.6, 24)
    T(s, t, { x: M + 0.9, y, w: CW - 0.9, h: 1.15, fontSize: 20, valign: 'middle' })
  })
}
{
  const s = contentSlide('The challenges')
  const groups = [['Day 2', CHALLENGES.filter((c) => c.day === 2)], ['Later days', CHALLENGES.filter((c) => c.day !== 2)]]
  const cw = (CW - 0.4) / 2
  groups.forEach(([head, cs], g) => {
    const x = M + g * (cw + 0.4)
    T(s, head, { x, y: TOP, w: cw, h: 0.4, fontFace: MONO, fontSize: 14, bold: true, color: K.tealText })
    cs.forEach((c, k) => {
      const y = TOP + 0.55 + k * 0.56
      badge(s, x, y, c.n, 0.42, 16)
      T(s, c.title, { x: x + 0.6, y, w: cw - 1.9, h: 0.42, fontSize: 17, valign: 'middle' })
      T(s, `${c.minutes} min`, { x: x + cw - 1.2, y, w: 1.2, h: 0.42, fontFace: MONO, fontSize: 13, color: K.ink3, align: 'right', valign: 'middle' })
    })
  })
}
{
  const s = contentSlide('What the block colors mean')
  T(s, 'Every block\'s color tells you which section of the block list it lives in. Click a colored dot on the left side of the app to jump to that section.', { x: M, y: TOP, w: CW, h: 0.75, fontSize: 18, color: K.ink2 })
  const cw = (CW - 0.4) / 2
  LEGEND.forEach(([key, what], i) => {
    const x = M + (i % 2) * (cw + 0.4), y = TOP + 1.0 + Math.floor(i / 2) * 1.12
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: y + 0.05, w: 0.38, h: 0.38, rectRadius: 0.08, fill: { color: BLOCK[key][1] }, line: { color: BLOCK[key][1] } })
    T(s, BLOCK[key][0], { x: x + 0.6, y, w: cw - 0.6, h: 0.45, fontFace: HEAD, fontSize: 20, bold: true, valign: 'middle' })
    T(s, what, { x: x + 0.6, y: y + 0.45, w: cw - 0.6, h: 0.55, fontSize: 16, color: K.ink2 })
  })
}

// facts tiles in a row, as on the site
function facts(s, items, x, y, w) {
  const gap = 0.2, tw = (w - gap * (items.length - 1)) / items.length
  items.forEach(([label, value], i) => {
    const tx = x + i * (tw + gap)
    card(s, tx, y, tw, 0.95)
    T(s, label, { x: tx + 0.2, y: y + 0.12, w: tw - 0.4, h: 0.3, fontSize: 12, color: K.ink3 })
    T(s, value, { x: tx + 0.2, y: y + 0.42, w: tw - 0.4, h: 0.45, fontFace: MONO, fontSize: value.length > 18 ? 14 : 18, bold: true, color: K.tealDark, fit: 'none' })
  })
}
// the build steps: chip + block text in mono, then the note. Each row is as tall as its note
// needs (about 0.105 in per character of 14 pt text, a little generous), and two columns are
// balanced by height, not by count, so a long note never runs into the next step.
const noteHeight = (text, width) => Math.ceil((text.length * 0.105) / width) * 0.25
function steps(s, items, x, y, w, h, first = 0) {
  const cols = items.length > 5 ? 2 : 1
  const cw = (w - (cols - 1) * 0.35) / cols
  const rows = items.map(([block, cat, note]) => ({ block, cat, note, h: 0.36 + noteHeight(`${BLOCK[cat][0]}. ${note}`, cw - 0.65) + 0.2 }))
  const total = rows.reduce((a, r) => a + r.h, 0)
  let col = 0, cy = y
  rows.forEach((r, i) => {
    // start the second column once the first holds about half the height
    if (cols === 2 && col === 0 && cy - y + r.h / 2 > total / 2 && i > 0) { col = 1; cy = y }
    const cx = x + col * (cw + 0.35)
    T(s, String(first + i + 1), { x: cx, y: cy, w: 0.35, h: 0.3, fontFace: MONO, fontSize: 13, bold: true, color: K.tealText })
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: cx + 0.38, y: cy + 0.07, w: 0.17, h: 0.17, rectRadius: 0.03, fill: { color: BLOCK[r.cat][1] }, line: { color: BLOCK[r.cat][1] } })
    T(s, r.block, { x: cx + 0.65, y: cy, w: cw - 0.65, h: 0.32, fontFace: MONO, fontSize: 14, bold: true })
    T(s, [{ text: `${BLOCK[r.cat][0]}. `, options: { bold: true } }, { text: r.note }], { x: cx + 0.65, y: cy + 0.34, w: cw - 0.65, h: r.h - 0.4, fontSize: 14, color: K.ink2 })
    cy += r.h
    if (cy - y > h + 0.05) console.warn(`build steps run past the slide: "${r.block}"`)
  })
}

for (const c of CHALLENGES) {
  const head = `${c.n}. ${c.title}`
  // 1. what to build: goal, numbers, and the idea behind it
  {
    const s = contentSlide(head)
    T(s, `Challenge ${c.n}  ·  Day ${c.day === 2 ? '2' : '3 or later'}  ·  About ${c.minutes} min`, { x: M, y: TOP - 0.05, w: CW, h: 0.35, fontFace: MONO, fontSize: 13, bold: true, color: K.tealText })
    T(s, c.goal, { x: M, y: TOP + 0.4, w: CW, h: 0.85, fontSize: 22 })
    let y = TOP + 1.4
    facts(s, c.facts, M, y, Math.min(CW, c.facts.length * 3.1))
    y += 1.25
    if (c.from) { card(s, M, y, CW, 0.6, K.cream2); T(s, c.from, { x: M + 0.25, y, w: CW - 0.5, h: 0.6, fontSize: 16, valign: 'middle' }); y += 0.85 }
    if (c.concept) {
      T(s, c.concept[0], { x: M, y, w: CW, h: 0.4, fontFace: HEAD, fontSize: 20, bold: true })
      T(s, c.concept[1], { x: M, y: y + 0.45, w: CW, h: 6.75 - y - 0.45, fontSize: 16, color: K.ink2 })
    }
  }
  // 2. the click-through it needs (More Movement)
  if (c.walk) await walkthrough(c.walk)
  // 3. the finished program and the order to drag the blocks in
  const pic = await img(c.code.src, { density: 200 })
  const combine = !c.code.wide && c.code.steps.length <= 4
  if (combine) {
    const s = contentSlide(`${c.n}. Build it`)
    card(s, M, TOP, 5.6, 5.3)
    s.addImage({ data: pic.data, ...fit(pic, { x: M + 0.3, y: TOP + 0.3, w: 5.0, h: 4.7 }), altText: `SPIKE word blocks for challenge ${c.n}: ${c.title}` })
    steps(s, c.code.steps, M + 6.0, TOP + 0.1, CW - 6.0, 5.2)
  } else {
    const s = contentSlide(`${c.n}. Your finished program`)
    card(s, M, TOP, CW, 5.3)
    s.addImage({ data: pic.data, ...fit(pic, { x: M + 0.3, y: TOP + 0.3, w: CW - 0.6, h: 4.7 }), altText: `SPIKE word blocks for challenge ${c.n}: ${c.title}` })
    // a long list (Challenge 6 has 11 blocks) carries on to a second Build it slide
    const all = c.code.steps
    const tall = all.reduce((a, [, cat, note]) => a + 0.56 + noteHeight(`${BLOCK[cat][0]}. ${note}`, (CW - 0.35) / 2 - 0.65), 0) > 2 * 5.1
    const parts = tall ? [all.slice(0, Math.ceil(all.length / 2)), all.slice(Math.ceil(all.length / 2))] : [all]
    parts.forEach((part, k) => {
      const s2 = contentSlide(parts.length > 1 ? `${c.n}. Build it (${k + 1} of ${parts.length})` : `${c.n}. Build it`)
      steps(s2, part, M, TOP, CW, 5.3, k === 0 ? 0 : parts[0].length)
    })
  }
  // 4. test it, why it matters, stuck, go further
  {
    const s = contentSlide(`${c.n}. Test it`)
    const cw = (CW - 0.3) / 2
    card(s, M, TOP, cw, 2.15)
    T(s, 'Test it', { x: M + 0.3, y: TOP + 0.2, w: cw - 0.6, h: 0.4, fontFace: HEAD, fontSize: 18, bold: true })
    T(s, c.test, { x: M + 0.3, y: TOP + 0.65, w: cw - 0.6, h: 1.4, fontSize: 14, color: K.ink2 })
    card(s, M, TOP + 2.35, cw, 1.75)
    T(s, 'Why it matters', { x: M + 0.3, y: TOP + 2.55, w: cw - 0.6, h: 0.4, fontFace: HEAD, fontSize: 18, bold: true })
    T(s, c.match, { x: M + 0.3, y: TOP + 3.0, w: cw - 0.6, h: 1.0, fontSize: 14, color: K.ink2 })
    const sx = M + cw + 0.3
    card(s, sx, TOP, cw, 4.1)
    T(s, 'Stuck?', { x: sx + 0.3, y: TOP + 0.2, w: cw - 0.6, h: 0.4, fontFace: HEAD, fontSize: 18, bold: true })
    T(s, c.stuck.flatMap(([p, f], i) => [
      { text: p, options: { bold: true, color: K.ink, breakLine: true } },
      { text: f, options: { color: K.ink2, breakLine: i < c.stuck.length - 1, paraSpaceAfter: 10 } },
    ]), { x: sx + 0.3, y: TOP + 0.65, w: cw - 0.6, h: 3.35, fontSize: 14 })
    card(s, M, TOP + 4.3, CW, 1.0, K.cream2)
    T(s, [{ text: 'Go further. ', options: { bold: true, color: K.ink } }, { text: c.further, options: { color: K.ink2 } }], { x: M + 0.3, y: TOP + 4.3, w: CW - 0.6, h: 1.0, fontSize: 15, valign: 'middle' })
  }
}

// --- rules --------------------------------------------------------------------------------------
addSection('Rules')
sectionSlide('Rules and match play', 'What a legal sumo robot is, how a match starts and is won, and what our robot does from the first second to the last.')
{
  const s = contentSlide('The robot')
  const w = (CW - 2 * 0.3) / 3
  LIMITS.forEach(([label, value], i) => {
    const x = M + i * (w + 0.3)
    card(s, x, TOP + 0.6, w, 2.6)
    T(s, label, { x: x + 0.35, y: TOP + 0.95, w: w - 0.7, h: 0.4, fontSize: 18, color: K.ink3 })
    T(s, value, { x: x + 0.35, y: TOP + 1.5, w: w - 0.7, h: 1.2, fontFace: MONO, fontSize: 40, bold: true, color: K.tealDark })
  })
}
{
  const s = contentSlide('Starting a match')
  START.forEach((t, i) => {
    const y = TOP + 0.15 + i * 1.65
    badge(s, M, y, i + 1, 0.5, 20)
    T(s, t, { x: M + 0.75, y: y - 0.05, w: 5.6, h: 1.5, fontSize: 17 })
  })
  const arc = await img(ringSvg('arc')), line = await img(ringSvg('line'))
  const cw = 2.85
  ;[[arc, 'An arc wider than the robot'], [line, 'To the white line, then spin']].forEach(([im, cap], i) => {
    const x = 7.15 + i * (cw + 0.3)
    card(s, x, TOP + 0.4, cw, 3.6)
    s.addImage({ data: im.data, x: x + 0.25, y: TOP + 0.6, w: cw - 0.5, h: cw - 0.5, altText: cap })
    T(s, cap, { x: x + 0.15, y: TOP + 3.15, w: cw - 0.3, h: 0.6, fontSize: 14, bold: true, align: 'center' })
  })
}
{
  const s = contentSlide('How to win')
  WIN.forEach((t, i) => {
    const y = TOP + 0.5 + i * 1.6
    badge(s, M, y, i + 1, 0.7, 28)
    T(s, t, { x: M + 1.0, y, w: 10.5, h: 1.2, fontSize: 24, valign: 'middle' })
  })
}
{
  const s = contentSlide('What our robot does in a match')
  const w = (CW - 3 * 0.25) / 4
  PHASES.forEach((p, i) => {
    const x = M + i * (w + 0.25)
    card(s, x, TOP, w, 5.3)
    T(s, p.name, { x: x + 0.25, y: TOP + 0.2, w: w - 0.5, h: 0.45, fontFace: HEAD, fontSize: 22, bold: true })
    T(s, p.when, { x: x + 0.25, y: TOP + 0.7, w: w - 0.5, h: 0.5, fontFace: MONO, fontSize: 11, color: K.tealText })
    T(s, p.does, { x: x + 0.25, y: TOP + 1.2, w: w - 0.5, h: 1.65, fontSize: 14, color: K.ink2 })
    T(s, p.sensor, { x: x + 0.25, y: TOP + 2.9, w: w - 0.5, h: 0.5, fontFace: MONO, fontSize: 11, bold: true, color: K.tealDark })
    T(s, [{ text: 'Tip. ', options: { bold: true, color: K.ink } }, { text: p.tip, options: { color: K.ink2 } }], { x: x + 0.25, y: TOP + 3.45, w: w - 0.5, h: 1.45, fontSize: 12 })
    T(s, p.challenge[1], { x: x + 0.25, y: TOP + 4.85, w: w - 0.5, h: 0.3, fontSize: 12, bold: true, color: K.tealText })
  })
}
{
  const s = contentSlide('Tournaments')
  T(s, TOURNAMENT.map((t, i) => ({ text: t, options: { breakLine: i < TOURNAMENT.length - 1, paraSpaceAfter: 14 } })), { x: M, y: TOP + 0.2, w: 6.6, h: 4.5, fontSize: 18, color: K.ink2 })
  const x = 7.6, w = W - M - x
  card(s, x, TOP + 0.2, w, 4.4)
  T(s, 'Before every match', { x: x + 0.3, y: TOP + 0.45, w: w - 0.6, h: 0.4, fontFace: HEAD, fontSize: 18, bold: true })
  T(s, list(CHECKLIST, { gap: 10 }), { x: x + 0.3, y: TOP + 1.0, w: w - 0.6, h: 3.4, fontSize: 15, color: K.ink2 })
}
{
  const s = slide('TITLE')
  s.addText('Into the ring', { placeholder: 'title' })
  s.addText(`Class website: ${SITE}\nOffline copy: SPIKE-Sumo-Class.html\nSPIKE app: spike.legoeducation.com`, { placeholder: 'body' })
  const full = await img('model/full.webp')
  s.addImage({ data: full.data, ...fit(full, { x: 7.4, y: 1.0, w: 5.5, h: 5.5 }), altText: 'The finished sumo robot' })
}

mkdirSync('dist-slides', { recursive: true })
await pres.writeFile({ fileName: OUT })
// pptxgenjs writes folder entries into the zip, which cloud services (Google Drive included) can
// refuse to open; repack with files only, in the same order
const parts = unzipSync(readFileSync(OUT))
writeFileSync(OUT, zipSync(Object.fromEntries(Object.entries(parts).filter(([name]) => !name.endsWith('/')))))
console.log(`${OUT}: ${pres.slides.length} slides`)
