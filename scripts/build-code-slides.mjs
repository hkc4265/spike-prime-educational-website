// The coding part of the class as its own slide deck, in the Secret City Wildbots look (black,
// neon green and the four gear colors of the 4265 logo). Each challenge is one slide: the
// finished program as big as it fits, and beside it only what the blocks can't tell you (where to
// start, the goal, the blocks this challenge adds, and what working looks like). That text lives
// in src/deck.js. Build order, the idea behind it and help go in the speaker notes.
// Wiring, connecting and the rules are left out: the first-30-minutes page (start.html) has them.
//
// Fonts are Google Fonts (Big Shoulders Display, Atkinson Hyperlegible, JetBrains Mono), so the
// deck looks as designed in Google Slides, or in PowerPoint on a computer that has them installed.
//
// Usage: npm run slides:code   -> dist-slides/SPIKE-Sumo-Coding.pptx
import pptxgen from 'pptxgenjs'
import sharp from 'sharp'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { unzipSync, zipSync } from 'fflate'
import { WALKTHROUGHS } from '../src/walkthroughs.js'
import { CHALLENGES } from '../src/challenges.js'
import { DECK } from '../src/deck.js'

const OUT = 'dist-slides/SPIKE-Sumo-Coding.pptx'
const palette = JSON.parse(readFileSync('src/palette.json', 'utf8'))

// Wildbots colors (the team site's tokens). Neon green is for dark slides and highlights only;
// on white, small green text uses the darker greenText so it stays readable.
const K = {
  black: '0B0C0A', ink2: '2C3128', muted: '565E50', faint: '8A9283', rule: 'D8DDD2', panel: 'F6F8F3',
  darkRule: '2A2E26', darkMuted: 'A3AA9C', white: 'FFFFFF',
  green: '76FF03', greenText: '2F7D00', magenta: 'FF0099', blue: '478FCD', yellow: 'F7EC12',
}
const DISP = 'Big Shoulders Display'
const BODY = 'Atkinson Hyperlegible'
const MONO = 'JetBrains Mono'
// SPIKE's block colors, so a chip matches the section students click in the app
const CAT = {
  events: ['Events', 'F5C402'], movement: ['Movement', 'FF4CCD'], moremovement: ['More Movement', 'FF4CCD'],
  control: ['Control', 'FFB515'], sensors: ['Sensors', '34CCF1'], operators: ['Operators', '00B94D'],
  variables: ['Variables', 'FF9835'], motors: ['Motors', '0090F5'],
}
// what each section of the block list is for (the same words as src/BlockColorMap.jsx)
const WHAT = {
  MOTORS: ['Motors', 'One motor at a time. We drive with Movement blocks instead.'],
  MOVEMENT: ['Movement', 'Both wheels together: drive, turn, set speed.'],
  LIGHT: ['Light', 'The hub\'s lights and screen.', true],
  SOUND: ['Sound', 'Beeps and music.', true],
  EVENTS: ['Events', 'Start things: when program starts, broadcast a message.'],
  CONTROL: ['Control', 'Wait, repeat, forever, and if blocks that make choices.'],
  SENSORS: ['Sensors', 'Questions about the world: is something close? is it white?'],
  OPERATORS: ['Operators', 'Combine answers, like this or that.'],
  VARIABLES: ['Variables', 'Named boxes that hold a value.'],
  'MY BLOCKS': ['My Blocks', 'Blocks you make yourself.', true],
}

// --- images: Google Slides cannot show SVG or WebP from a .pptx, so PNG or JPEG only ---------------
async function img(path, { jpeg = false, density = 300 } = {}) {
  const src = readFileSync(`public/${path}`)
  let s = sharp(src, path.endsWith('.svg') ? { density } : {})
  s = jpeg ? s.flatten({ background: '#ffffff' }).jpeg({ quality: 86 }) : s.png()
  const buf = await s.toBuffer()
  const meta = await sharp(buf).metadata()
  return { data: `image/${jpeg ? 'jpeg' : 'png'};base64,${buf.toString('base64')}`, w: meta.width, h: meta.height }
}
// The separate stacks of a program picture, found by cutting along empty bands of pixels (an
// XY-cut): a stack's blocks always touch, so only the space between stacks is empty all the way
// across. Returns one cropped PNG per stack, top-left first, or [] for a single stack.
async function stacks(path, density = 300) {
  const { data, info } = await sharp(readFileSync(`public/${path}`), { density }).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: W0, height: H0 } = info
  const ink = (x, y) => { const i = (y * W0 + x) * 4; return data[i + 3] > 10 && !(data[i] > 245 && data[i + 1] > 245 && data[i + 2] > 245) }
  const GAP = 40
  const cut = (r, axis) => {
    const [a0, a1, b0, b1] = axis === 'x' ? [r.x, r.x + r.w, r.y, r.y + r.h] : [r.y, r.y + r.h, r.x, r.x + r.w]
    const full = []
    for (let a = a0; a < a1; a++) {
      let any = false
      for (let b = b0; b < b1 && !any; b++) any = axis === 'x' ? ink(a, b) : ink(b, a)
      full.push(any)
    }
    const runs = []
    let start = -1, empty = 0
    full.forEach((on, k) => {
      if (on) { if (start < 0) start = k; else if (empty >= GAP) { runs.push([start, k - empty]); start = k } empty = 0 } else if (start >= 0) empty++
    })
    if (start >= 0) runs.push([start, full.length - empty])
    return runs.map(([s, e]) => axis === 'x' ? { x: a0 + s, y: r.y, w: e - s, h: r.h } : { x: r.x, y: a0 + s, w: r.w, h: e - s })
  }
  // alternate cuts until nothing splits, trimming each piece to its ink
  const split = (r, axis = 'x', tried = 0) => {
    const parts = cut(r, axis)
    if (parts.length > 1) return parts.flatMap((p) => split(p, axis === 'x' ? 'y' : 'x', 0))
    if (tried) return [parts[0] ?? r]
    return split(parts[0] ?? r, axis === 'x' ? 'y' : 'x', 1)
  }
  const pieces = split({ x: 0, y: 0, w: W0, h: H0 }).filter((p) => p.w * p.h > W0 * H0 * 0.01)
  if (pieces.length < 2) return []
  pieces.sort((p, q) => (Math.abs(p.x - q.x) < 80 ? p.y - q.y : p.x - q.x))
  const pad = 24
  return Promise.all(pieces.map(async (p) => {
    const left = Math.max(0, p.x - pad), top = Math.max(0, p.y - pad)
    const buf = await sharp(readFileSync(`public/${path}`), { density }).extract({ left, top, width: Math.min(W0 - left, p.w + 2 * pad), height: Math.min(H0 - top, p.h + 2 * pad) }).png().toBuffer()
    const meta = await sharp(buf).metadata()
    return { data: `image/png;base64,${buf.toString('base64')}`, w: meta.width, h: meta.height }
  }))
}
function fit(im, box) {
  const s = Math.min(box.w / im.w, box.h / im.h)
  const w = im.w * s, h = im.h * s
  return { x: box.x + (box.w - w) / 2, y: box.y + (box.h - h) / 2, w, h }
}
// rough line count for wrapped text, so stacked text boxes don't run into each other
function lines(text, perLine) {
  let n = 1, len = 0
  for (const word of String(text).split(/\s+/)) {
    if (len && len + 1 + word.length > perLine) { n++; len = word.length } else len += (len ? 1 : 0) + word.length
  }
  return n
}

// --- deck ---------------------------------------------------------------------------------------
const pres = new pptxgen()
pres.layout = 'LAYOUT_WIDE' // 13.333 x 7.5 in
pres.title = 'SPIKE Prime Sumo: Coding'
pres.subject = 'The coding challenges, one program per slide'
pres.author = 'Secret City Wildbots'
pres.company = 'Secret City Wildbots, FRC 4265'
pres.theme = { headFontFace: DISP, bodyFontFace: BODY }
const W = 13.333, M = 0.6, CW = W - 2 * M
const PANEL = 4.75 // the challenge slides' info column

// the one repeated mark: the four gear colors of the 4265 logo
const QUAD = [K.magenta, K.blue, K.green, K.yellow]
const quadObjects = (x, y) => QUAD.map((c, i) => ({ rect: { x: x + i * 0.19, y, w: 0.13, h: 0.13, fill: { color: c }, line: { color: c } } }))
const footer = (color) => [{ text: { text: 'SUMO BOT CLASS', options: { x: 9.4, y: 7.02, w: 2.65, h: 0.25, fontFace: MONO, fontSize: 9, color, align: 'right', valign: 'middle', margin: 0 } } }]
const number = (color) => ({ x: 12.15, y: 7.02, w: 0.6, h: 0.25, fontFace: MONO, fontSize: 9, color, align: 'left', valign: 'middle', margin: 0 })

pres.defineSlideMaster({
  title: 'TITLE',
  background: { color: K.black },
  objects: [
    ...quadObjects(0.8, 0.86),
    { text: { text: 'SECRET CITY WILDBOTS  ·  FRC 4265', options: { x: 1.65, y: 0.78, w: 6, h: 0.3, fontFace: MONO, fontSize: 13, bold: true, color: K.green, margin: 0 } } },
    { placeholder: { options: { name: 'title', type: 'title', x: 0.8, y: 1.55, w: 6.6, h: 3.4, fontFace: DISP, fontSize: 104, bold: true, color: K.white, align: 'left', valign: 'top', margin: 0, lineSpacingMultiple: 0.88 }, text: '' } },
    { placeholder: { options: { name: 'body', type: 'body', x: 0.8, y: 5.2, w: 6.2, h: 1.3, fontFace: BODY, fontSize: 20, color: K.darkMuted, align: 'left', valign: 'top', margin: 0 }, text: '' } },
  ],
})
pres.defineSlideMaster({
  title: 'SECTION',
  background: { color: K.black },
  objects: [
    { placeholder: { options: { name: 'title', type: 'title', x: 0.8, y: 5.25, w: 6.2, h: 1.2, fontFace: DISP, fontSize: 80, bold: true, color: K.white, align: 'left', valign: 'top', margin: 0 }, text: '' } },
    ...footer('565E50'),
  ],
  slideNumber: number('565E50'),
})
// one per challenge; the long-title layout has a smaller title, since a size set on the slide
// itself is ignored by some apps
for (const [title, size] of [['CHALLENGE', 46], ['CHALLENGE_LONG', 36]]) {
  pres.defineSlideMaster({
    title,
    background: { color: K.white },
    objects: [
      { rect: { x: 0, y: 0, w: PANEL, h: 7.5, fill: { color: K.panel }, line: { color: K.panel } } },
      ...quadObjects(0.6, 0.6),
      { placeholder: { options: { name: 'title', type: 'title', x: 0.6, y: 0.95, w: PANEL - 1.0, h: 1.5, fontFace: DISP, fontSize: size, bold: true, color: K.black, align: 'left', valign: 'top', margin: 0, lineSpacingMultiple: 0.9 }, text: '' } },
      ...footer(K.faint),
    ],
    slideNumber: number(K.faint),
  })
}
// a program close-up, or any slide that is mostly one picture
pres.defineSlideMaster({
  title: 'PICTURE',
  background: { color: K.white },
  objects: [
    ...quadObjects(0.6, 0.53),
    { placeholder: { options: { name: 'title', type: 'title', x: 1.5, y: 0.35, w: 8.5, h: 0.5, fontFace: DISP, fontSize: 28, bold: true, color: K.black, align: 'left', valign: 'middle', margin: 0 }, text: '' } },
    ...footer(K.faint),
  ],
  slideNumber: number(K.faint),
})

let section = ''
const addSection = (title) => { section = title; pres.addSection({ title }) }
const slide = (master, title) => { const s = pres.addSlide({ masterName: master, sectionTitle: section }); if (title) s.addText(title, { placeholder: 'title' }); return s }
const T = (s, text, o) => s.addText(text, { isTextBox: true, margin: 0, fontFace: BODY, color: K.black, valign: 'top', ...o })
const chip = (s, x, y, color, size = 0.17) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: size, h: size, rectRadius: 0.035, fill: { color }, line: { color } })
const up = (t) => t.toUpperCase()
const two = (n) => String(n).padStart(2, '0')

// --- opening ------------------------------------------------------------------------------------
addSection('Start')
const full = await img('model/full.webp')
{
  const s = slide('TITLE')
  s.addText([{ text: 'CODE A', options: { breakLine: true } }, { text: 'SUMO BOT', options: { color: K.green } }], { placeholder: 'title' })
  s.addText(`${CHALLENGES.length} short challenges, one program at a time. Build it, test it on the robot, then add the next.`, { placeholder: 'body' })
  s.addImage({ data: full.data, ...fit(full, { x: 7.2, y: 1.2, w: 5.7, h: 5.4 }), altText: 'The finished sumo robot' })
}
{
  // the app's real block list down the left, a line from each dot to what that section is for
  const s = slide('PICTURE', 'WHAT THE BLOCK COLORS MEAN')
  const strip = await img('app/palette.png')
  const top = 1.25, h = 5.75, w = h * (palette.width / palette.height)
  s.addImage({ data: strip.data, x: M + 0.3, y: top, w, h, altText: 'The SPIKE app\'s list of block sections, as it appears down the left edge of a project' })
  for (const c of palette.categories) {
    const [name, what, off] = WHAT[c.name]
    const y = top + (c.dot / 100) * h
    s.addShape(pres.shapes.LINE, { x: M + 0.3 + w - 0.08, y, w: 0.55, h: 0, line: { color: K.rule, width: 1.25 } })
    T(s, [
      { text: `${name}   `, options: { fontFace: MONO, bold: true, color: off ? K.faint : K.black } },
      { text: off ? `${what} Not needed for sumo.` : what, options: { color: off ? K.faint : K.ink2 } },
    ], { x: M + 0.3 + w + 0.6, y: y - 0.2, w: CW - w - 0.9, h: 0.4, fontSize: 17, valign: 'middle' })
  }
  s.addNotes('Every program starts with a yellow "when program starts" block from Events. Students click a colored dot to jump to that section of the block list.')
}

// a dark divider with the day's challenges listed
function divider(num, label, cs) {
  addSection(label)
  const s = slide('SECTION', up(label))
  T(s, num, { x: 0.8, y: 0.5, w: 6.5, h: 4.6, fontFace: DISP, fontSize: 300, bold: true, color: K.green, valign: 'bottom' })
  const x = 7.6, w = W - 0.8 - x
  cs.forEach((c, i) => {
    const y = 1.0 + i * 0.58
    s.addShape(pres.shapes.LINE, { x, y, w, h: 0, line: { color: K.darkRule, width: 1 } })
    T(s, two(c.n), { x, y: y + 0.12, w: 0.6, h: 0.35, fontFace: MONO, fontSize: 14, bold: true, color: K.green })
    T(s, c.title, { x: x + 0.7, y: y + 0.1, w: w - 0.7, h: 0.38, fontSize: 18, color: 'D9DDD3' })
  })
}

// one slide per click of an app click-through (Challenge 4 turns on More Movement)
async function walkthrough(id) {
  const steps = WALKTHROUGHS[id].steps
  for (const [i, st] of steps.entries()) {
    const s = slide('PICTURE', up(WALKTHROUGHS[id].title))
    const im = await img(st.img, { jpeg: true })
    const at = fit(im, { x: M, y: 1.2, w: 8.6, h: 5.6 })
    s.addImage({ data: im.data, ...at, altText: `SPIKE app: ${st.text}` })
    s.addShape(pres.shapes.RECTANGLE, { ...at, fill: { type: 'none' }, line: { color: K.rule, width: 0.75 } })
    if (st.ring) {
      const [rx, ry, rw, rh] = st.ring
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
        x: at.x + (rx / 100) * at.w, y: at.y + (ry / 100) * at.h, w: (rw / 100) * at.w, h: (rh / 100) * at.h,
        rectRadius: 0.06, fill: { type: 'none' }, line: { color: K.magenta, width: 3.5 }, objectName: 'Click here',
      })
    }
    const px = M + 9.0, pw = W - M - px
    T(s, `STEP ${i + 1} OF ${steps.length}`, { x: px, y: 1.3, w: pw, h: 0.3, fontFace: MONO, fontSize: 12, bold: true, color: K.greenText })
    T(s, st.text, { x: px, y: 1.8, w: pw, h: 4.6, fontSize: 20, color: K.ink2 })
  }
}

// speaker notes: everything the site says about the challenge that is not on the slide
function notes(c) {
  const out = []
  if (c.from) out.push(`START: ${c.from}`, '')
  out.push('BUILD ORDER')
  c.code.steps.forEach(([block, cat, note], i) => out.push(`${i + 1}. ${block} (${CAT[cat][0]}): ${note}`))
  if (c.concept) out.push('', c.concept[0].toUpperCase(), c.concept[1])
  out.push('', 'TEST IT', c.test, '', 'WHY IT MATTERS', c.match, '', 'STUCK?')
  c.stuck.forEach(([p, f]) => out.push(`- ${p} ${f}`))
  out.push('', `GO FURTHER: ${c.further}`, '', `About ${c.minutes} minutes.`)
  return out.join('\n')
}

// --- the challenges -----------------------------------------------------------------------------
const day2 = CHALLENGES.filter((c) => c.day === 2), later = CHALLENGES.filter((c) => c.day !== 2)
for (const c of CHALLENGES) {
  if (c === day2[0]) divider('02', 'Day two', day2)
  if (c === later[0]) divider('03+', 'Later days', later)
  const d = DECK[c.n]

  // 1. the app step it needs first
  if (c.walk) await walkthrough(c.walk)

  // 2. the challenge: the panel on the left, the program as big as it fits on the right
  {
    // a title that might take three lines at 46 pt gets the smaller layout; the goal always sits
    // under two lines of title, so it is in the same place on every slide
    const long = lines(up(c.title), 13) > 2
    const s = slide(long ? 'CHALLENGE_LONG' : 'CHALLENGE', up(c.title))
    const px = 0.6, pw = PANEL - 1.0
    T(s, `CHALLENGE ${two(c.n)}  ·  ${up(d.start)}`, { x: 1.45, y: 0.55, w: PANEL - 1.55, h: 0.25, fontFace: MONO, fontSize: 11, bold: true, color: K.greenText })
    let y = long ? 2.2 : 2.5
    T(s, c.goal, { x: px, y, w: pw, h: lines(c.goal, 36) * 0.27 + 0.05, fontSize: 15, color: K.ink2 })
    y += lines(c.goal, 36) * 0.27 + 0.32
    T(s, d.added.length ? 'WHAT\'S NEW' : 'WHAT CHANGED', { x: px, y, w: pw, h: 0.22, fontFace: MONO, fontSize: 10, bold: true, color: K.greenText, charSpacing: 1 })
    y += 0.34
    if (d.changed) {
      T(s, d.changed, { x: px, y, w: pw, h: lines(d.changed, 40) * 0.23, fontSize: 13, color: K.ink2 })
      y += lines(d.changed, 40) * 0.23 + 0.16
    }
    for (const [block, cat, why] of d.added) {
      const h = 0.25 + lines(why, 40) * 0.21
      chip(s, px, y + 0.06, CAT[cat][1])
      T(s, [
        { text: block, options: { fontFace: MONO, fontSize: 12, bold: true, color: K.black } },
        { text: `   ${CAT[cat][0]}`, options: { fontSize: 10, color: K.faint, breakLine: true } },
        { text: why, options: { fontSize: 12.5, color: K.ink2 } },
      ], { x: px + 0.3, y, w: pw - 0.3, h })
      y += h + 0.1
    }
    const dh = 0.3 + lines(d.done, 38) * 0.25
    const dy = 7.0 - dh
    if (y > dy - 0.1) console.warn(`challenge ${c.n}: the panel runs into "Done when" (${y.toFixed(2)} > ${(dy - 0.1).toFixed(2)})`)
    s.addShape(pres.shapes.LINE, { x: px, y: dy - 0.12, w: pw, h: 0, line: { color: K.rule, width: 1 } })
    T(s, 'DONE WHEN', { x: px, y: dy, w: pw, h: 0.22, fontFace: MONO, fontSize: 10, bold: true, color: K.greenText, charSpacing: 1 })
    T(s, d.done, { x: px, y: dy + 0.3, w: pw, h: dh - 0.3, fontSize: 14, color: K.black })

    const pic = await img(c.code.src, { density: c.code.wide ? 300 : 450 })
    s.addImage({ data: pic.data, ...fit(pic, { x: PANEL + 0.45, y: 0.45, w: W - PANEL - 0.95, h: 6.4 }), altText: `SPIKE word blocks for challenge ${c.n}: ${c.title}` })
    s.addNotes(notes(c))
  }

  // 3. a program of several stacks is small on one slide, so each stack again, close up
  if (c.code.wide) {
    const parts = await stacks(c.code.src)
    parts.forEach((part, k) => {
      const s = slide('PICTURE', up(c.title))
      T(s, `CHALLENGE ${two(c.n)}  ·  STACK ${k + 1} OF ${parts.length}`, { x: W - M - 4, y: 0.47, w: 4, h: 0.3, fontFace: MONO, fontSize: 11, bold: true, color: K.greenText, align: 'right' })
      s.addImage({ data: part.data, ...fit(part, { x: M, y: 1.15, w: CW, h: 5.7 }), altText: `SPIKE word blocks for challenge ${c.n}, stack ${k + 1} of ${parts.length}` })
      s.addNotes(notes(c))
    })
  }
}

{
  addSection('End')
  const s = slide('TITLE')
  s.addText([{ text: 'INTO THE', options: { breakLine: true } }, { text: 'RING', options: { color: K.green } }], { placeholder: 'title' })
  s.addText('The last program is the match program. Download it to the hub, unplug, and line up back to back.', { placeholder: 'body' })
  s.addImage({ data: full.data, ...fit(full, { x: 7.2, y: 1.2, w: 5.7, h: 5.4 }), altText: 'The finished sumo robot' })
}

mkdirSync('dist-slides', { recursive: true })
await pres.writeFile({ fileName: OUT })
// pptxgenjs writes folder entries into the zip, which Google Drive can refuse; repack files only
const parts = unzipSync(readFileSync(OUT))
writeFileSync(OUT, zipSync(Object.fromEntries(Object.entries(parts).filter(([name]) => !name.endsWith('/')))))
console.log(`${OUT}: ${pres.slides.length} slides`)
