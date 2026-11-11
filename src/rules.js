// Rules and match play (rules.html). Combined from the two sources in docs/ideas/site-additions.md:
// the start procedure, win condition and tournament format from the Secret City Wildbots
// (FRC 4265) sumo class deck, the robot limits and strategy tips from the Atomic Eagles' site.
// Anything neither source fixes (ring size, match length, rounds) is left to the event.

export const LIMITS = [
  ['Largest size', '12 × 12 in'],
  ['Heaviest', '2 lb'],
  ['Parts', 'LEGO only'],
]

export const START = [
  'Both robots go in the middle of the ring, back to back, facing away from each other.',
  'When the match starts, wait three seconds. Moving early breaks the rules, so put the wait in your program.',
  'The first move must be an arc at least as wide as the robot, or a drive to the white line followed by a spin. Turning on the spot as a first move is not allowed.',
]

export const WIN = [
  'Push the other robot out of the ring. Once any part of it touches the floor outside, you win.',
  'A robot that drives itself out loses too, even if nobody pushed it.',
]

// One entry per phase, in the order they happen. `binder` is a subsystem id on the binder page,
// `challenge` the learn-path challenge that builds the behavior.
export const PHASES = [
  {
    name: 'Opening',
    when: 'First 3 seconds, then one move',
    does: 'The robot waits out the start rule, then pivots off the line at an angle so it is not facing its opponent head on.',
    sensor: 'Drive motors A + B',
    binder: ['hub', 'Hub & Motors'],
    challenge: [3, 'Challenge 3'],
    tip: 'Keep two or three openings ready (turn left, turn right, drive to the line) and pick one that suits each opponent.',
  },
  {
    name: 'Seek',
    when: 'Until it finds the opponent',
    does: 'The robot spins slowly on the spot so the distance sensor sweeps the whole ring.',
    sensor: 'Ultrasonic sensor, port E',
    binder: ['ultrasonic', 'Ultrasonic Sensor'],
    challenge: [4, 'Challenge 4'],
    tip: 'A slow spin stops facing the opponent; a fast one turns straight past them before the robot can react.',
  },
  {
    name: 'Attack',
    when: 'Opponent closer than 20 in',
    does: 'The robot drives at full speed for as long as the opponent stays in front of it. This is what pushes them out.',
    sensor: 'Ultrasonic sensor, port E',
    binder: ['ultrasonic', 'Ultrasonic Sensor'],
    challenge: [6, 'Challenges 6 and 8'],
    tip: 'Make your attacking parts white. They can set off an opponent\'s back-up-on-white code and push them away for you.',
  },
  {
    name: 'Defend',
    when: 'White line, or a hit',
    does: 'Seeing the white edge or feeling a hit makes the robot back up one rotation and go back to searching.',
    sensor: 'Light sensors C + D, force sensor F',
    binder: ['light', 'Light Sensors'],
    challenge: [11, 'Challenges 11 and 13'],
    tip: 'Mount the light sensors about 2 inches in front of the wheels, so the robot sees the line before its wheels reach it.',
  },
]

export const TOURNAMENT = [
  'Lego sumo tournaments are usually double elimination. You can lose a match and still go on to win the tournament, but a second loss puts you out.',
  'Brackets are often run on Challonge. A gray result is a loss and an orange one is a win, and the bracket shows who you face next.',
]

export const CHECKLIST = [
  'Clean the wheels with a lint roller so they grip the ring.',
  'Check the hub battery is charged.',
  'Check every cable is clipped in and every sensor is in the right port.',
  'Pick the opening for this opponent.',
]
