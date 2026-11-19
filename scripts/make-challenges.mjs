// Writes the learn-path challenge projects as SPIKE word-block files.
//
// Each challenge is a .llsp3 (a zip holding manifest.json, scratch.sb3 and icon.svg) built on
// Touch Sensor Code.llsp3 as a template, so the stage, sprite and assets match what the SPIKE
// app saves. Opcodes and input shapes are copied from the saved projects; ones they do not use
// (setDistance) follow astrospark/flippertools' strings.json.
//
// icon.svg is only a placeholder: the SPIKE app draws the real block picture when the project
// is opened and saved. After that, `npm run code` extracts it like the other code images.
//
// Usage: node scripts/make-challenges.mjs [--force]
import { unzipSync, zipSync, strToU8 } from 'fflate'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const TEMPLATE = 'Spike Code Segments/Touch Sensor Code.llsp3'
// v2: the November 2026 learn path. The first version's files stay in Challenges/.
const OUT = 'Spike Code Segments/Challenges v2'

// Block ids use Scratch's wide alphabet; the project id in the manifest must stick to the
// letters, digits, - and _ the app itself uses (one with a / in it would not open).
const ID_CHARS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!#%()*+,-./:;=?@[]^_`{|}~'
const PROJECT_ID_CHARS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_'
const randomId = (chars, n) => Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
const newId = () => randomId(ID_CHARS, 20)

// --- Block builders -------------------------------------------------------------------------
// A block is { opcode, inputs, fields }. Input values are a literal (num), a dropdown shadow,
// a nested block (a condition), or an array of blocks (the inside of a loop or if); `build`
// flattens the tree into Scratch's id -> block map.
const num = (v) => ({ literal: [4, String(v)] })
const positive = (v) => ({ literal: [5, String(v)] })
const shadow = (opcode, field, value) => ({ opcode, fields: { [field]: [value, null] }, isShadow: true })
const WHITE = '10' // SPIKE's color-selector value for white

const B = {
  whenProgramStarts: () => ({ opcode: 'flipperevents_whenProgramStarts' }),
  wait: (seconds) => ({ opcode: 'control_wait', inputs: { DURATION: positive(seconds) } }),
  forever: (body) => ({ opcode: 'control_forever', inputs: { SUBSTACK: body } }),
  if: (condition, body) => ({ opcode: 'control_if', inputs: { CONDITION: condition, SUBSTACK: body } }),
  repeatUntil: (condition, body) => ({ opcode: 'control_repeat_until', inputs: { CONDITION: condition, SUBSTACK: body } }),
  or: (a, b) => ({ opcode: 'operator_or', inputs: { OPERAND1: a, OPERAND2: b } }),
  setStopBrake: () => ({ opcode: 'flippermoremove_movementSetStopMethod', fields: { STOP: ['1', null] } }),
  steer: (steering, value, unit) => ({
    opcode: 'flippermove_steer',
    fields: { UNIT: [unit, null] },
    inputs: {
      STEERING: shadow('flippermove_rotation-wheel', 'field_flippermove_rotation-wheel', String(steering)),
      VALUE: num(value),
    },
  }),
  startDualSpeed: (left, right) => ({ opcode: 'flippermoremove_startDualSpeed', inputs: { LEFT: num(left), RIGHT: num(right) } }),
  startMove: (direction) => ({
    opcode: 'flippermove_startMove',
    inputs: { DIRECTION: shadow('flippermove_custom-icon-direction', 'field_flippermove_custom-icon-direction', direction) },
  }),
  isDistance: (port, comparator, value, unit) => ({
    opcode: 'flippersensors_isDistance',
    fields: { COMPARATOR: [comparator, null], UNIT: [unit, null] },
    inputs: {
      PORT: shadow('flippersensors_distance-sensor-selector', 'field_flippersensors_distance-sensor-selector', port),
      VALUE: typeof value === 'object' ? value : num(value), // a number, or B.variable(...)
    },
  }),
  isColor: (port, color) => ({
    opcode: 'flippersensors_isColor',
    inputs: {
      PORT: shadow('flippersensors_color-sensor-selector', 'field_flippersensors_color-sensor-selector', port),
      VALUE: shadow('flippersensors_color-selector', 'field_flippersensors_color-selector', color),
    },
  }),
  isPressed: (port) => ({
    opcode: 'flippersensors_isPressed',
    fields: { OPTION: ['pressed', null] },
    inputs: { PORT: shadow('flippersensors_force-sensor-selector', 'field_flippersensors_force-sensor-selector', port) },
  }),
  setMovementPair: (pair) => ({
    opcode: 'flippermove_setMovementPair',
    inputs: { PAIR: shadow('flippermove_movement-port-selector', 'field_flippermove_movement-port-selector', pair) },
  }),
  movementSpeed: (speed) => ({ opcode: 'flippermove_movementSpeed', inputs: { SPEED: num(speed) } }),
  setDistance: (distance, unit) => ({
    opcode: 'flippermove_setDistance',
    fields: { UNIT: [unit, null] },
    inputs: { DISTANCE: shadow('flippermove_custom-set-move-distance-number', 'field_flippermove_custom-set-move-distance-number', String(distance)) },
  }),
  move: (direction, value, unit) => ({
    opcode: 'flippermove_move',
    fields: { UNIT: [unit, null] },
    inputs: {
      DIRECTION: shadow('flippermove_custom-icon-direction', 'field_flippermove_custom-icon-direction', direction),
      VALUE: num(value),
    },
  }),
  stopMove: () => ({ opcode: 'flippermove_stopMove' }),
  ifElse: (condition, body, elseBody) => ({ opcode: 'control_if_else', inputs: { CONDITION: condition, SUBSTACK: body, SUBSTACK2: elseBody } }),
  waitUntil: (condition) => ({ opcode: 'control_wait_until', inputs: { CONDITION: condition } }),
  // Broadcasts and variables are named; ids are made once per name per project (see `names`).
  broadcast: (msg) => ({ opcode: 'event_broadcast', inputs: { BROADCAST_INPUT: { raw: () => [1, [11, msg, names.broadcast(msg)]] } } }),
  whenIReceive: (msg) => ({ opcode: 'event_whenbroadcastreceived', fields: { BROADCAST_OPTION: () => [msg, names.broadcast(msg)] } }),
  setVariable: (v, value) => ({ opcode: 'data_setvariableto', fields: { VARIABLE: () => [v, names.variable(v, value)] }, inputs: { VALUE: { raw: () => [1, [10, String(value)]] } } }),
  // a variable dropped into a number slot (the 20 is what shows if it is pulled out again)
  variable: (v) => ({ raw: () => [3, [12, v, names.variable(v)], [4, '20']] }),
  // the hub's own buttons: 'left' or 'right'
  whenButton: (button) => ({ opcode: 'flipperevents_whenButton', fields: { BUTTON: [button, null], EVENT: ['pressed', null] } }),
  // "<variable> = <text>", as in the Full Sumo Code's Start Sequence check
  varEquals: (v, text) => ({
    opcode: 'operator_equals',
    inputs: { OPERAND1: { raw: () => [3, [12, v, names.variable(v)], [10, '']] }, OPERAND2: { raw: () => [1, [10, text]] } },
  }),
}

// Per-project registry of broadcast and variable ids, reset by `project`.
const names = {
  broadcasts: {}, variables: {},
  broadcast(msg) { return (this.broadcasts[msg] ??= newId()) },
  variable(v, value = 0) { return (this.variables[v] ??= { id: newId(), value }).id },
}

// Flattens one script (a list of stacked blocks) into the blocks map, returning the top id.
function build(map, stack, parent = null, pos = null) {
  let prevId = null
  let topId = null
  for (const node of stack) {
    const id = newId()
    const block = {
      opcode: node.opcode,
      next: null,
      parent: prevId ?? parent,
      inputs: {},
      fields: Object.fromEntries(Object.entries(node.fields ?? {}).map(([k, v]) => [k, typeof v === 'function' ? v() : v])),
      shadow: false,
      topLevel: false,
    }
    if (!prevId && pos) Object.assign(block, { parent: null, topLevel: true, x: pos.x, y: pos.y })
    map[id] = block
    for (const [name, value] of Object.entries(node.inputs ?? {})) {
      if (value.raw) block.inputs[name] = value.raw()
      else if (value.literal) block.inputs[name] = [1, value.literal]
      else if (value.isShadow) {
        const sid = newId()
        map[sid] = { opcode: value.opcode, next: null, parent: id, inputs: {}, fields: value.fields, shadow: true, topLevel: false }
        block.inputs[name] = [1, sid]
      } else if (Array.isArray(value)) block.inputs[name] = [2, build(map, value, id)]
      else block.inputs[name] = [2, build(map, [value], id)]
    }
    if (prevId) map[prevId].next = id
    else topId = id
    prevId = id
  }
  return topId
}

function project(template, { name, scripts, extensions }) {
  const outer = unzipSync(readFileSync(template))
  const sb3 = unzipSync(outer['scratch.sb3'])
  const p = JSON.parse(Buffer.from(sb3['project.json']).toString())

  const blocks = {}
  names.broadcasts = {}
  names.variables = {}
  // side by side, so a second "when I receive" stack sits to the right of the setup stack
  // (a third stack goes under the first, so the picture stays two stacks wide)
  scripts.forEach((stack, i) => build(blocks, stack, null, { x: (i % 2) * 520, y: Math.floor(i / 2) * 340 }))
  const [stage, sprite] = p.targets
  stage.broadcasts = Object.fromEntries(Object.entries(names.broadcasts).map(([msg, id]) => [id, msg]))
  stage.variables = {}
  sprite.variables = Object.fromEntries(Object.entries(names.variables).map(([v, { id, value }]) => [id, [v, value]]))
  sprite.blocks = blocks
  p.monitors = []
  p.extensions = extensions
  sb3['project.json'] = strToU8(JSON.stringify(p))

  const now = new Date().toISOString()
  const manifest = JSON.parse(Buffer.from(outer['manifest.json']).toString())
  Object.assign(manifest, {
    name, id: randomId(PROJECT_ID_CHARS, 12), created: now, lastsaved: now, extensions,
    hardware: {}, workspaceX: 120, workspaceY: 80, zoomLevel: 0.675, state: { ...manifest.state, hasMonitors: false },
  })
  delete manifest.lastConnectedHubType
  const scratch = zipSync(sb3)
  manifest.size = scratch.length

  const icon = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="60" viewBox="0 0 420 60"><text x="10" y="35" font-family="sans-serif" font-size="16">${name}: open in SPIKE and save to draw the blocks</text></svg>`
  return zipSync({ 'manifest.json': strToU8(JSON.stringify(manifest)), 'scratch.sb3': scratch, 'icon.svg': strToU8(icon) })
}

// --- Challenges ------------------------------------------------------------------------------
// The learn path, version 2 (class feedback, November 2026). Every program keeps only the blocks
// its lesson needs: a sensor gets a short program of its own first, then joins the seek loop.
// Ports: drive A (left, seen from behind) + B, light C (or D), distance E, force F.
// A challenge is one stack, or several ({ scripts: [...] }) for broadcast programs.
const motors = (speed) => [B.setMovementPair('AB'), B.movementSpeed(speed)]
// Wait out the 3 s start rule, then pivot off the line at an angle (the robot's opening).
const opening = () => [B.wait(3), B.steer(50, 1.6, 'rotations')]
const seeOpponent = () => B.isDistance('E', '<', 20, 'inches')
const lostOpponent = () => B.isDistance('E', '>', 20, 'inches')
const atEdge = () => B.isColor('C', WHITE)
const backUp = () => B.move('back', 1, 'rotations')
const spin = () => B.startDualSpeed(23, -23)
const SEEK = 'seeking'

// The match program from challenge 8 on: setup sends "seeking", and every behavior that ends
// (a charge, a back-up) sends it again so the search starts over from the top.
const charge = (stopAtEdge) => B.if(seeOpponent(), [
  B.repeatUntil(stopAtEdge ? B.or(lostOpponent(), atEdge()) : lostOpponent(), [B.startMove('forward')]),
  B.broadcast(SEEK),
])
const edge = () => B.if(atEdge(), [backUp(), B.broadcast(SEEK)])
const hit = () => B.if(B.isPressed('F'), [backUp(), B.broadcast(SEEK)])
const matchProgram = ({ withOpening = true, ring = false, hits = false } = {}) => ({
  scripts: [
    [B.whenProgramStarts(), ...motors(100), B.setStopBrake(), ...(withOpening ? opening() : []), B.broadcast(SEEK)],
    [B.whenIReceive(SEEK), B.forever([spin(), charge(ring), ...(ring ? [edge()] : []), ...(hits ? [hit()] : [])])],
  ],
})

const challenges = {
  '01 Drive': [
    B.whenProgramStarts(),
    ...motors(50),
    B.setDistance(17.5, 'cm'), // optional for sumo: lets the hub count inches
    B.move('forward', 10, 'inches'),
    B.move('back', 10, 'inches'),
  ],
  // Steering 50 stops one wheel, so the bot pivots; 1.2 rotations is a first guess at 90 degrees.
  '02 Turn': [B.whenProgramStarts(), ...motors(50), B.steer(50, 1.2, 'rotations')],
  '03 Opening': [B.whenProgramStarts(), ...motors(100), ...opening()],
  '04 Spin': [B.whenProgramStarts(), ...motors(100), ...opening(), B.forever([spin()])],
  // The distance sensor on its own: follow a hand, stop when it goes away.
  '05 Eyes': [B.whenProgramStarts(), ...motors(50), B.forever([B.ifElse(seeOpponent(), [B.startMove('forward')], [B.stopMove()])])],
  '06 Charge': [
    B.whenProgramStarts(), ...motors(100), B.setStopBrake(),
    B.forever([spin(), B.if(seeOpponent(), [B.repeatUntil(lostOpponent(), [B.startMove('forward')])])]),
  ],
  // A broadcast on its own: setup sends a message, and the message starts the spin.
  '07 Message': { scripts: [[B.whenProgramStarts(), ...motors(100), B.broadcast(SEEK)], [B.whenIReceive(SEEK), B.forever([spin()])]] },
  '08 Seek': matchProgram({ withOpening: false }),
  '09 Match': matchProgram(),
  // The light sensor on its own: push the robot onto white by hand and it backs off.
  '10 Light': [B.whenProgramStarts(), ...motors(50), B.forever([B.if(atEdge(), [backUp()])])],
  // The green Operators blocks on their own: an or watches both light sensors at once.
  '11 Green': [B.whenProgramStarts(), ...motors(50), B.forever([B.if(B.or(B.isColor('C', WHITE), B.isColor('D', WHITE)), [backUp()])])],
  '12 Ring': matchProgram({ ring: true }),
  // The force sensor on its own.
  '13 Hit': [B.whenProgramStarts(), ...motors(50), B.forever([B.if(B.isPressed('F'), [backUp()])])],
  '14 Ring and hit': matchProgram({ ring: true, hits: true }),
  // A variable where it gets used: Challenge 7's spin waits until Seeking is YES, and the hub's
  // left button sets it (the Full Sumo Code's Start Sequence works the same way).
  '15 Variable': {
    scripts: [
      [B.whenProgramStarts(), B.setVariable('Seeking', 'NO'), ...motors(100), B.broadcast(SEEK)],
      [B.whenIReceive(SEEK), B.forever([B.if(B.varEquals('Seeking', 'YES'), [spin()])])],
      [B.whenButton('left'), B.setVariable('Seeking', 'YES')],
    ],
  },
}

// Hardware extensions the blocks use (control_, operator_ and the like are built in).
function extensionsOf(stack) {
  const found = new Set()
  const walk = (node) => {
    if (Array.isArray(node)) return node.forEach(walk)
    if (!node?.opcode) return
    const ext = node.opcode.split('_')[0]
    if (ext.startsWith('flipper')) found.add(ext)
    Object.values(node.inputs ?? {}).forEach(walk)
  }
  walk(stack)
  return ['flipperevents', 'flippermove', 'flippermoremove', 'flippersensors'].filter((e) => found.has(e))
}

// Never overwrite a challenge that has already been opened and saved in the SPIKE app (its
// icon.svg is the real picture); pass --force to rebuild from scratch.
const force = process.argv.includes('--force')
mkdirSync(OUT, { recursive: true })
for (const [name, def] of Object.entries(challenges)) {
  const file = `${OUT}/${name}.llsp3`
  if (existsSync(file) && !force) { console.log(`${file} exists, skipped`); continue }
  const scripts = def.scripts ?? [def]
  writeFileSync(file, project(TEMPLATE, { name, scripts, extensions: extensionsOf(scripts) }))
  console.log(file)
}
