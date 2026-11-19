// Shared content for the three hub mockups (hub-a/b/c.html). Same information in each, so the
// layouts can be compared on their own merits. Text is drawn from src/parts.js, src/challenges.js
// and src/rules.js; the "expert" tiers and the frame tips come from the reviewer feedback and are
// draft copy until they get their own pages.
import { parts } from '../src/parts.js'
import { CHALLENGES } from '../src/challenges.js'
import { PHASES, LIMITS } from '../src/rules.js'

const part = (k) => parts.find((p) => p.key === k)
const ch = (n) => CHALLENGES.find((c) => c.n === n)

// Each topic has three tiers, read top to bottom: surface (shaded darkest), deeper, expert.
// `links` ties the build piece, the sensor, the code and the challenge together.
//   onRobot  part keys whose dots on the full render open this topic
export const TOPICS = [
  {
    key: 'start',
    title: 'Start and opening',
    group: 'Code',
    level: 'Start here',
    image: 'model/hub.webp',
    onRobot: [],
    surface: 'The robot must wait three seconds after the match starts, then make one legal move off the line at an angle.',
    deeper: {
      text: 'The hold is in the code, not in a person\'s finger. A variable called Start Sequence is YES while setup runs and NO once it is done; the search only starts when it reads NO, so the robot cannot move before it is ready.',
      facts: [['Wait', '3 s'], ['Opening', 'Steer right 50'], ['Distance', '1.6 rotations']],
    },
    expert: {
      text: 'Keep two or three openings ready (turn left, turn right, drive to the line) and pick one that suits each opponent. Our Full Sumo Code has no wait block yet: adding one is the last step of the learn path.',
    },
    links: {
      build: ['index.html#hub', 'Hub & Motors'],
      sensor: ['index.html#hub', 'Drive motors A + B'],
      code: ['index.html#hub', 'Opening Sequence'],
      challenge: ['learn.html#challenge-3', 'Challenge 3'],
      match: ['rules.html#start-title', 'Starting a match'],
    },
  },
  {
    key: 'drive',
    title: 'Drive and wheels',
    group: 'Build',
    level: 'Start here',
    image: 'model/wheels.webp',
    onRobot: ['hub', 'wheels'],
    surface: part('wheels').uses,
    deeper: {
      text: part('hub').uses,
      facts: [['Motors', 'A + B'], ['Speed', '100%'], ['Stop mode', 'Brake'], ['One rotation', '17.5 cm']],
    },
    expert: {
      text: 'Pushing power comes from grip, and grip comes from weight on the driven wheels. Move heavy parts (the hub, the battery) over the wheels rather than over the ball caster.',
    },
    links: {
      build: ['index.html#wheels', 'Wheels & Front Ball'],
      sensor: ['index.html#hub', 'Drive motors A + B'],
      code: ['learn.html#challenge-1', 'Move blocks'],
      challenge: ['learn.html#challenge-1', 'Challenges 1 and 2'],
      match: ['rules.html#match-title', 'Attack'],
    },
  },
  {
    key: 'ultrasonic',
    title: 'Finding the opponent',
    group: 'Sense',
    level: 'Start here',
    image: 'model/ultrasonic.webp',
    onRobot: ['ultrasonic'],
    surface: part('ultrasonic').uses,
    deeper: {
      text: ch(5).concept[1],
      facts: [['Port', 'E'], ['Trigger', '< 20 in'], ['Spin speed', '23%']],
    },
    expert: {
      text: 'One sensor only sees straight ahead, so the robot has to spin until it faces the opponent. A second ultrasonic sensor angled to one side tells it which way to turn, so it can take the short way round.',
    },
    links: {
      build: ['index.html#ultrasonic', 'Ultrasonic Sensor'],
      sensor: ['index.html#ultrasonic', 'Port E'],
      code: ['index.html#ultrasonic', 'Ultrasonic Sensor Code'],
      challenge: ['learn.html#challenge-4', 'Challenges 4 and 5'],
      match: ['rules.html#match-title', 'Seek and attack'],
    },
  },
  {
    key: 'light',
    title: 'Staying in the ring',
    group: 'Sense',
    level: 'Start here',
    image: 'model/light.webp',
    onRobot: ['light'],
    surface: part('light').uses,
    deeper: {
      text: ch(6).concept[1],
      facts: [['Port', 'C'], ['Edge color', 'White'], ['Back up', '1 rotation']],
    },
    expert: {
      text: 'The robot carries two light sensors but the code only reads port C. Reading both tells it which front corner reached the line, so it can back away from that side instead of straight back.',
    },
    links: {
      build: ['index.html#light', 'Light Sensors'],
      sensor: ['index.html#light', 'Port C'],
      code: ['index.html#light', 'Edge check'],
      challenge: ['learn.html#challenge-6', 'Challenge 6'],
      match: ['rules.html#match-title', 'Defend'],
    },
  },
  {
    key: 'touch',
    title: 'Feeling a hit',
    group: 'Sense',
    level: 'Advanced',
    image: 'model/touch.webp',
    onRobot: ['touch'],
    surface: part('touch').uses,
    deeper: {
      text: ch(7).stuck.find(([p]) => p.startsWith('It reacts late'))[1],
      facts: [['Port', 'F'], ['Back up', '1 rotation']],
    },
    expert: {
      text: 'A hit the distance sensor cannot see usually comes from the side or behind. Decide which way to turn after backing off, so the robot faces where the hit came from.',
    },
    links: {
      build: ['index.html#touch', 'Touch Sensor'],
      sensor: ['index.html#touch', 'Port F'],
      code: ['index.html#touch', 'Touch Sensor Code'],
      challenge: ['learn.html#challenge-7', 'Challenge 7'],
      match: ['rules.html#match-title', 'Defend'],
    },
  },
  {
    key: 'frame',
    title: 'Frame and build tips',
    group: 'Build',
    level: 'Start here',
    image: 'model/frame.webp',
    onRobot: ['frame', 'wiring'],
    surface: 'A good sumo frame is sturdy, keeps its weight over the drive wheels, and has nothing sticking out the front for an opponent to catch.',
    deeper: {
      text: part('frame').uses + ' ' + part('wiring').uses,
      facts: LIMITS,
    },
    expert: {
      text: 'Mount the light sensors about 2 inches in front of the wheels, so the robot sees the line before its wheels reach it. White parts on the front can set off an opponent\'s back-up-on-white code.',
    },
    links: {
      build: ['index.html#frame', 'Frame'],
      sensor: ['index.html#wiring', 'Wire Holders'],
      code: ['index.html#program', 'Full Program'],
      challenge: ['learn.html#challenge-7', 'Test it in the ring'],
      match: ['rules.html#robot-title', 'Robot limits'],
    },
  },
  {
    key: 'messages',
    title: 'Broadcasts and variables',
    group: 'Code',
    level: 'Advanced',
    image: 'model/full.webp',
    onRobot: [],
    surface: 'Each behavior is its own stack of blocks, started by a message. The robot jumps between them like a small state machine.',
    deeper: {
      text: ch(8).concept[1],
      facts: ch(8).facts,
    },
    expert: {
      text: 'A variable remembers something between stacks. Start Sequence keeps the search from running before setup is done; the same idea can count hits or remember which opening was picked.',
    },
    links: {
      build: ['index.html#hub', 'Hub & Motors'],
      sensor: ['index.html#program', 'Every sensor'],
      code: ['index.html#program', 'Full Sumo Code'],
      challenge: ['learn.html#challenge-8', 'Challenge 8'],
      match: ['rules.html#match-title', 'All four phases'],
    },
  },
  {
    key: 'rules',
    title: 'Rules and match day',
    group: 'Compete',
    level: 'Start here',
    image: 'model/full.webp',
    onRobot: [],
    surface: 'Push the other robot out of the ring. A robot that drives itself out loses too.',
    deeper: {
      text: 'Every match runs through the same four phases: ' + PHASES.map((p) => p.name.toLowerCase()).join(', ') + '. Each one is a subsystem in the binder and a challenge in the learn path.',
      facts: LIMITS,
    },
    expert: {
      text: 'Tournaments are usually double elimination: one loss and you can still win, a second puts you out. Clean the wheels and check the ports before every match.',
    },
    links: {
      build: ['rules.html#robot-title', 'Robot limits'],
      sensor: ['rules.html#match-title', 'Sensor per phase'],
      code: ['rules.html#start-title', 'Start rule'],
      challenge: ['learn.html#challenge-8', 'Challenge 8'],
      match: ['rules.html', 'Rules page'],
    },
  },
]

export const LINK_KINDS = [['build', 'Build piece'], ['sensor', 'Sensor'], ['code', 'Code'], ['challenge', 'Challenge'], ['match', 'In a match']]

export { CHALLENGES }

// Search index: topics, challenges ("how do I"), stuck answers ("I'm having trouble with") and rules.
//   intent  'like' | 'how' | 'trouble', used by the question-first layout to filter
export const INDEX = [
  ...TOPICS.map((t) => ({ kind: 'Topic', intent: 'like', title: t.title, text: t.surface, href: `#${t.key}`, topic: t.key })),
  ...CHALLENGES.map((c) => ({ kind: `Challenge ${c.n}`, intent: 'how', title: c.title, text: c.goal, href: `learn.html#challenge-${c.n}` })),
  ...CHALLENGES.flatMap((c) => c.stuck.map(([p, fix]) => ({ kind: 'Fix', intent: 'trouble', title: p, text: fix, href: `learn.html#challenge-${c.n}` }))),
  ...PHASES.map((p) => ({ kind: 'Match phase', intent: 'like', title: p.name, text: p.does, href: 'rules.html#match-title' })),
]

// Plain word match, title hits counted double. Good enough to judge the layout; a real build
// would want stemming ("charges" vs "charge").
export function search(q, intent) {
  const words = q.toLowerCase().split(/\s+/).filter((w) => w.length > 1)
  const pool = intent ? INDEX.filter((e) => e.intent === intent) : INDEX
  if (!words.length) return []
  return pool
    .map((e) => {
      const t = e.title.toLowerCase(), b = e.text.toLowerCase()
      const score = words.reduce((s, w) => s + (t.includes(w) ? 2 : 0) + (b.includes(w) ? 1 : 0), 0)
      return [score, e]
    })
    .filter(([s]) => s > 0)
    .sort((a, b) => b[0] - a[0])
    .slice(0, 6)
    .map(([, e]) => e)
}
