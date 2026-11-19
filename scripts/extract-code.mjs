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
}
// learn path v2: scripts/make-challenges.mjs writes these, then each is opened and downloaded
// again from the SPIKE web app (spike.legoeducation.com), which draws the real icon.svg
const V2 = ['01 Drive', '02 Turn', '03 Opening', '04 Spin', '05 Eyes', '06 Charge', '07 Message', '08 Seek', '09 Match', '10 Light', '11 Green', '12 Ring', '13 Hit', '14 Ring and hit', '15 Variable']
V2.forEach((name, i) => { projects[`challenge-${i + 1}`] = `Challenges v2/${name}.llsp3` })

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
