// One entry per callout / subsystem section. Geometry (dot + label slot) is generated from
// the Studio renders by `node scripts/process-renders.mjs` into layout.json; edit text here.
//
// Geometry is in % of the hero STAGE (16:10 box), as on the 4414 binder:
//   lx, ly  text label anchor (left edge for side:'right', right edge for 'left')
//   dx, dy  the dot on the part; a leader line joins the two
// To nudge a dot by hand, open the site with ?tune and click the stage.
//
// Section fields:
//   uses   what the subsystem does in a match
//   specs  [label, value] rows; rows still at 'TODO' are facts only the builder knows and are hidden
//   code   the SPIKE blocks behind it: src is extracted from the .llsp3 by `npm run code`
import layout from './layout.json'

export const FULL = { key: 'full', title: 'Full Robot', image: 'model/full.webp', alt: 'Full robot, three-quarter view' }

const meta = [
  {
    key: 'hub',
    title: 'Hub & Motors',
    line: 'SPIKE Prime hub mounted on the drive motors.',
    uses: 'The hub runs the program and reads every sensor. At the start of a match it sets up the drive motors, makes the opening move, then spins in place to search for the opponent.',
    specs: [['Drive motors', 'A + B'], ['Speed', '100%'], ['Stop mode', 'Brake'], ['Sensor ports', 'C, E, F']],
    code: {
      src: 'code/opening.svg',
      title: 'Opening Sequence & Brainy Code',
      steps: [
        'When the program starts, set the movement motors to A + B, speed to 100% and brake at stop.',
        'Broadcast Opening: steer right (50) for 1.6 rotations to get off the start line at an angle.',
        'Broadcast Seek Sequence: forever spin in place (left 23%, right -23%) until a sensor sees something.',
      ],
    },
  },
  {
    key: 'wheels',
    title: 'Wheels & Front Ball',
    line: 'Two independently driven wheels and a ball caster.',
    uses: 'Each wheel has its own motor, so the bot can spin on the spot to search and drive straight to push. The front ball caster carries the nose with almost no friction.',
    specs: [['Wheel diameter', 'TODO'], ['Gearing', 'TODO']],
  },
  {
    key: 'ultrasonic',
    title: 'Ultrasonic Sensor',
    line: 'Distance sensor facing forward at the front of the frame.',
    uses: 'The eyes of the robot. While spinning, it watches for anything closer than 20 inches and, when it sees the opponent, sends the bot charging straight at it.',
    specs: [['Port', 'E'], ['Trigger distance', '< 20 in']],
    code: {
      src: 'code/ultrasonic.svg',
      title: 'Ultrasonic Sensor Code',
      steps: [
        'Spin in place (left 23%, right -23%) while searching.',
        'If the sensor on port E sees something closer than 20 inches, an opponent is in front.',
        'Drive forward until it is farther than 20 inches again, then go back to seeking.',
      ],
    },
  },
  {
    key: 'light',
    title: 'Light Sensors',
    line: 'Two light sensors in black frames at the front corners.',
    uses: 'They look down at the mat. The ring is dark with a white edge, so seeing white means the bot is about to drive out, and it backs up.',
    specs: [['Port', 'C'], ['Edge colour', 'White']],
    code: {
      // Light Sensor Code.llsp3 currently holds the touch program, so this shows the full
      // program; switch to 'code/light.svg' after re-exporting and running `npm run code`.
      src: 'code/full.svg',
      wide: true, // the whole program: scrolls sideways on phones
      title: 'Edge check (from the Full Sumo Code)',
      steps: [
        'Inside the seek loop, check whether the colour sensor on port C sees white.',
        'If it does, the bot is at the ring edge: move back 1 rotation.',
        'Broadcast Seek Sequence to start searching again.',
        'The edge check also stops a charge, so the bot never pushes itself out.',
      ],
    },
  },
  {
    key: 'touch',
    title: 'Touch Sensor',
    line: 'Mounted on the frame behind the hub.',
    uses: 'A force sensor that reports a hit. When it is pressed, the bot reverses away and goes back to searching.',
    specs: [['Port', 'F']],
    code: {
      src: 'code/touch.svg',
      title: 'Touch Sensor Code',
      steps: [
        'If the force sensor on port F is pressed…',
        'move back 1 rotation,',
        'then broadcast Seek Sequence to start searching again.',
      ],
    },
  },
  {
    key: 'frame',
    title: 'Frame',
    line: 'Flat black beam base that ties every assembly together.',
    uses: 'A low, stiff base that holds the hub, motors and sensors in fixed positions, so the sensors always point the same way and pushes go straight into the frame.',
    specs: [['Beams', 'TODO'], ['Overall size', 'TODO']],
  },
  {
    key: 'wiring',
    title: 'Wire Holders',
    line: 'Three clips keep cables clear of the wheels.',
    uses: 'Cables are routed through the clips so they cannot snag in the wheels or get pulled out of a port during a shove.',
    specs: [['Holders', '3']],
  },
]

export const parts = meta.map((m) => ({ ...m, image: `model/${m.key}.webp`, ...layout[m.key] }))

// Closing section: the whole match program.
export const PROGRAM = {
  key: 'program',
  title: 'Full Program',
  uses: 'All of the pieces above in one program. Each behaviour is a broadcast, so the hub moves between them like a small state machine.',
  code: {
    src: 'code/full.svg',
    wide: true,
    title: 'Full Sumo Code',
    steps: [
      'Setup: motors A + B, 100% speed, brake at stop.',
      'Opening: steer right for 1.6 rotations.',
      'Seek (forever): spin in place at 23%.',
      'Opponent closer than 20 in (port E): charge forward until it is gone or the edge is seen.',
      'White under the light sensor (port C): back up 1 rotation and seek again.',
      'Touch sensor pressed (port F): back up 1 rotation and seek again.',
    ],
  },
}
