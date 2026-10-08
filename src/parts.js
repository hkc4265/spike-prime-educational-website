// One entry per callout. Geometry (dot + label slot) is generated from the Studio
// renders by `node scripts/process-renders.mjs` into layout.json; edit text here.
//
// Geometry is in % of the hero STAGE (16:10 box), as on the 4414 binder:
//   lx, ly  text label anchor (left edge for side:'right', right edge for 'left')
//   dx, dy  the dot on the part; a leader line joins the two
// To nudge a dot by hand, open the site with ?tune and click the stage.
//
// Fields marked TODO are facts only the builder knows (kept for the detail
// sections to come; not shown in the hero).
import layout from './layout.json'

export const FULL = { key: 'full', title: 'Full Robot', image: 'model/full.webp', alt: 'Full robot, three-quarter view' }

const meta = [
  {
    key: 'hub',
    title: 'Hub & Motors',
    line: 'SPIKE Prime hub mounted on the drive motors.',
    specs: [['Motors', 'TODO'], ['Motor ports', 'TODO'], ['Sensor ports', 'TODO']],
  },
  {
    key: 'wheels',
    title: 'Wheels & Front Ball',
    line: 'Two independently driven wheels and a ball caster.',
    specs: [['Wheel diameter', 'TODO'], ['Gearing', 'TODO']],
  },
  {
    key: 'ultrasonic',
    title: 'Ultrasonic Sensor',
    line: 'Distance sensor facing forward at the front of the frame.',
    specs: [['Port', 'TODO']],
  },
  {
    key: 'light',
    title: 'Light Sensors',
    line: 'Two light sensors in black frames at the front corners.',
    specs: [['Left port', 'TODO'], ['Right port', 'TODO']],
  },
  {
    key: 'touch',
    title: 'Touch Sensor',
    line: 'Mounted on the frame behind the hub.',
    specs: [['Port', 'TODO']],
  },
  {
    key: 'frame',
    title: 'Frame',
    line: 'Flat black beam base that ties every assembly together.',
    specs: [['Beams', 'TODO'], ['Overall size', 'TODO']],
  },
  {
    key: 'wiring',
    title: 'Wire Holders',
    line: 'Three clips keep cables clear of the wheels.',
    specs: [['Holders', '3']],
  },
]

export const parts = meta.map((m) => ({ ...m, image: `model/${m.key}.webp`, ...layout[m.key] }))
