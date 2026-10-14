// Pulls the block pictures out of the SPIKE projects.
//
// Every .llsp3 is a zip; its icon.svg is SPIKE's own render of the word blocks. This copies
// each one to public/code/<key>.svg for the subsystem sections, sized from its viewBox so a short
// script is not blown up to fill the column. Re-run after re-saving a project in the SPIKE app.
//
// Usage: npm run code   (or: node scripts/extract-code.mjs)
import { unzipSync } from 'fflate'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const SRC = 'Spike Code Segments'
const OUT = 'public/code'
const SCALE = 1.25 // display size relative to the SPIKE canvas

// key -> source project
const projects = {
  full: 'Full Sumo Code.llsp3',
  opening: 'Opening Sequence and Brainy Code.llsp3',
  ultrasonic: 'Ultrasonic Sensor Code.llsp3',
  light: 'Light Sensor Code.llsp3',
  touch: 'Touch Sensor Code.llsp3',
  // learn path (scripts/make-challenges.mjs writes these; open + save each in SPIKE first)
  'challenge-1': 'Challenges/1 Drive.llsp3',
  'challenge-2': 'Challenges/2 Turn.llsp3',
  'challenge-3': 'Challenges/3 Opening-1.llsp3',
  'challenge-4': 'Challenges/4 Seek.llsp3',
  'challenge-5': 'Challenges/5 Charge.llsp3',
  'challenge-6': 'Challenges/6 Edge.llsp3',
  'challenge-7': 'Challenges/7 Touch.llsp3',
}

mkdirSync(OUT, { recursive: true })
for (const [key, file] of Object.entries(projects)) {
  const zip = unzipSync(readFileSync(`${SRC}/${file}`), { filter: (f) => f.name === 'icon.svg' })
  if (!zip['icon.svg']) throw new Error(`${file}: no icon.svg inside`)
  const svg = Buffer.from(zip['icon.svg']).toString('utf8')
  const [, , w, h] = svg.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number)
  const size = `width="${Math.round(w * SCALE)}" height="${Math.round(h * SCALE)}"`
  writeFileSync(`${OUT}/${key}.svg`, svg.replace('<svg', `<svg ${size}`))
  console.log(`${file} -> ${OUT}/${key}.svg (${w}x${h})`)
}
