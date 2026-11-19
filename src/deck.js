// What the coding deck (scripts/build-code-slides.mjs) shows next to each program: only what the
// blocks themselves can't tell you. Ports, speeds and distances are left off on purpose, since
// they are printed in the program picture beside it.
//
//   start   where to begin: a new project, or which challenge to build on
//   added   the 1 to 3 blocks this challenge adds: [block, category, what it is for]
//   changed what moved, for a challenge that adds no new block (or needs a word on what moved)
//   done    what working looks like on the robot
export const DECK = {
  1: {
    start: 'New project',
    added: [
      ['when program starts', 'events', 'Every program hangs under this one.'],
      ['set movement motors / speed', 'movement', 'Pick the wheels (A + B) and how fast.'],
      ['move ↑ for 10 in', 'movement', 'Drives a set distance. ↓ comes back.'],
    ],
    done: 'It rolls about 10 inches forward, stops, and comes back to where it started.',
  },
  2: {
    start: 'Builds on 1',
    added: [['move right: 50 for 1.2 rotations', 'movement', 'The steering dial: right 50 pivots on one wheel. 1.2 is a guess, so tune it.']],
    done: 'It swings round until it faces sideways, at a right angle to where it started.',
  },
  3: {
    start: 'Builds on 2',
    added: [['wait 3 seconds', 'control', 'Sits still for the start rule. Moving early breaks the rules.']],
    done: 'It sits still for 3 seconds, then swings off to the right.',
  },
  4: {
    start: 'Builds on 3',
    added: [
      ['forever', 'control', 'Runs the blocks inside it again and again.'],
      ['start moving at 23 -23 % speed', 'moremovement', 'Wheels turn opposite ways, so it spins in place. Turn on More Movement first.'],
    ],
    done: 'After the opening it keeps spinning slowly on the spot until you press stop.',
  },
  5: {
    start: 'New project',
    added: [
      ['if ... then ... else', 'control', 'Two paths: one for yes, one for no.'],
      ['E is closer than 20 in', 'sensors', 'A yes-or-no question for the sensor.'],
      ['stop moving', 'movement', 'Stops the wheels when nothing is close.'],
    ],
    done: 'It drives toward your hand, and stops when you pull your hand away.',
  },
  6: {
    start: 'New project',
    added: [
      ['if ... then', 'control', 'Charge only when something is close.'],
      ['repeat until', 'control', 'Keep charging while it is in front.'],
      ['brake at stop', 'moremovement', 'Wheels lock, so it stops dead.'],
    ],
    done: 'It charges a book held in front of it, and spins again when you pull the book away.',
  },
  7: {
    start: 'New project',
    added: [
      ['broadcast seeking', 'events', 'Sends a message. Make a new one called seeking.'],
      ['when I receive seeking', 'events', 'A stack of its own that starts when the message arrives.'],
    ],
    done: 'It spins, just like Challenge 4 without the opening.',
  },
  8: {
    start: 'Builds on 6 + 7',
    changed: 'The charge from Challenge 6 moves into the seeking stack.',
    added: [['broadcast seeking', 'events', 'Sent again after each charge, so the search starts over.']],
    done: 'It charges a book held in front of it, then goes straight back to spinning.',
  },
  9: {
    start: 'Builds on 8',
    changed: 'No new blocks. The wait and the opening from Challenge 3 move into the setup stack, before broadcast seeking.',
    added: [],
    done: 'In the ring it waits 3 seconds, pivots off the line, then starts searching.',
  },
  10: {
    start: 'New project',
    added: [['C is color white', 'sensors', 'Is the light sensor over white? Use port C or D.']],
    done: 'Slide it onto white tape by hand, and it backs away by itself.',
  },
  11: {
    start: 'Builds on 10',
    added: [
      ['or', 'operators', 'Yes if either side is yes. Green blocks combine answers.'],
      ['D is color white', 'sensors', 'The second light sensor, on port D.'],
    ],
    done: 'White under either light sensor makes it back away.',
  },
  12: {
    start: 'Builds on 9',
    added: [
      ['... or C is color white', 'operators', 'In repeat until: the charge also ends at the white line.'],
      ['if C is color white', 'control', 'A second check in the loop: at the edge, back up and seek again.'],
    ],
    done: 'At the white line it stops, backs up, and goes back to searching.',
  },
  13: {
    start: 'New project',
    added: [['F is pressed', 'sensors', 'Is the force sensor pushed in?']],
    done: 'Push the force sensor with your finger, and it backs up.',
  },
  14: {
    start: 'Builds on 12',
    added: [['if F is pressed', 'control', 'A third check in the loop: after a hit, back up and seek again.']],
    done: 'Push the force sensor while it spins: it backs up, then spins again.',
  },
  15: {
    start: 'Builds on 7',
    added: [
      ['set Seeking to NO', 'variables', 'A variable: a named box. Starts at NO.'],
      ['Seeking = YES', 'operators', 'Spin only while the box says YES.'],
      ['when left Button pressed', 'events', 'The hub\'s left button sets it to YES.'],
    ],
    done: 'It sits still until you press the hub\'s left button, then spins.',
  },
  16: {
    start: 'Builds on 14',
    added: [
      ['broadcast Opening', 'events', 'The opening gets its own stack.'],
      ['set Start Sequence', 'variables', 'YES at the top of setup, NO at the end.'],
      ['if Start Sequence = NO', 'control', 'The search waits until setup is done.'],
    ],
    done: 'In the ring it behaves like Challenge 14, with the opening as its own stack.',
  },
}
