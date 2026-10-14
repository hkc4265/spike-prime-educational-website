// The learn path: one entry per challenge. Each builds on the one before and ends at the robot's
// Full Sumo Code. Block pictures come from Spike Code Segments/Challenges/*.llsp3 (written by
// `node scripts/make-challenges.mjs`, then opened and saved in the SPIKE app) via `npm run code`.
//
// Fields:
//   title    what the robot does when it works
//   minutes  rough class time (the old sumo class deck's run sheet, where it had one)
//   goal     one sentence: what to build
//   from     what to start from, when it is not a fresh project
//   facts    [label, value] tiles, the numbers students type into blocks
//   concept  optional [heading, text]: how a sensor or block works, before building with it
//   code     src (block picture) + steps: [block text, palette category, note] for the blocks
//            this challenge adds, in the order they are dragged in; `wide` scrolls on phones
//   test     what the robot should do when it runs
//   match    where this shows up in a real match
//   stuck    [problem, fix] pairs, shown under "Stuck?"
//   further  an optional extra for pairs who finish early

export const BEFORE = [
  'Turn the hub on with its center button.',
  'Connect it to the SPIKE app: plug in the USB cable (or use Bluetooth), click Connect at the top of the app and pick your hub.',
  'Start a new Word Blocks project and name it with your team name, for example "Thunder Bots Sumo Code". You will keep adding to this one project in every challenge.',
]

// Blocks from the More Movement extension are hidden until it is switched on.
const MORE_MOVEMENT = 'More Movement blocks are hidden at first: click "show extension blocks" in the bottom left corner and add More Movement.'

export const CHALLENGES = [
  {
    n: 1,
    title: 'Drive forward and back',
    minutes: 15,
    goal: 'Make the robot drive forward 10 inches, stop, and drive back to where it started.',
    facts: [['Drive motors', 'A + B'], ['Speed', '50%'], ['One rotation', '17.5 cm'], ['Distance', '10 in']],
    code: {
      src: 'code/challenge-1.svg',
      steps: [
        ['when program starts', 'events', 'It is usually on the canvas already; every other block snaps under it.'],
        ['set movement motors to A+B', 'movement', 'A and B are the ports the two drive motors plug into.'],
        ['set movement speed to 50 %', 'movement', 'Half speed is easier to watch while you test.'],
        ['set 1 motor rotation to 17.5 cm moved', 'movement', 'Tells the hub how far the robot rolls each time a wheel turns once, so it can count inches.'],
        ['move ↑ for 10 in', 'movement', 'Pick the up arrow, type 10, and change the unit to in.'],
        ['move ↓ for 10 in', 'movement', 'Same block with the down arrow, to come back.'],
      ],
    },
    test: 'Put the robot on the floor with room in front of it and press play. It should roll forward about 10 inches, stop, and roll back to its starting spot. Check it with a ruler.',
    match: 'Every move in a match, from the opening to backing away from the edge, is a move block like these. If the hub gets distances wrong, the robot can back straight out of the ring.',
    stuck: [
      ['Nothing happens.', 'Check the hub is connected, and that every block is snapped under "when program starts". Loose blocks never run.'],
      ['It drives backward when it should go forward.', 'The motors are listed the wrong way round. Change A+B to B+A.'],
      ['It goes too far or not far enough.', 'Your wheels may not be 17.5 cm around. Measure across a wheel in cm and multiply by 3.14, then put that number in the rotation block.'],
    ],
    further: 'Change the speed to 100% and run it again. Does it still stop at 10 inches? If it slides past, why might that be?',
  },
  {
    n: 2,
    title: 'Turn 90 degrees',
    minutes: 10,
    goal: 'Make the robot pivot on one wheel until it has turned a quarter of the way round.',
    from: 'Keep the first three blocks from Challenge 1 and take off the rotation block and both move blocks.',
    facts: [['Steering', 'right: 50'], ['Rotations', '1.2'], ['Turn', 'About 90°']],
    concept: ['How steering works', 'The steering dial goes from left: 100 to right: 100. At 0 both wheels turn together and the robot goes straight. At right: 50 the right wheel stops and the left wheel pushes the robot round it, a pivot turn. At right: 100 the wheels turn opposite ways and the robot spins on the spot.'],
    code: {
      src: 'code/challenge-2.svg',
      steps: [
        ['move right: 50 for 1.2 rotations', 'movement', 'Drag in a move block, click the arrow and switch it to the steering dial, then set it to right: 50. Change the unit to rotations and type 1.2.'],
      ],
    },
    test: 'Mark where the robot starts with a piece of tape along its side and press play. It should swing round until it faces sideways, at a right angle to the tape.',
    match: 'The robot\'s opening move is this exact block with a different number. Turning away at the start gets it off the line at an angle, so the opponent cannot just shove it straight back.',
    stuck: [
      ['It turns too far or not far enough.', 'Change 1.2 a little at a time: more rotations turn further. Every robot needs its own number.'],
      ['It turns left instead of right.', 'The dial is on the left side. Drag it to right: 50.'],
      ['It drives in a wide curve.', 'The dial is somewhere between 0 and 50. Set it exactly to right: 50 so one wheel stops.'],
    ],
    further: 'Use four move-and-turn pairs to drive the robot round a square and back to where it started.',
  },
  {
    n: 3,
    title: 'Wait, then make a legal opening',
    minutes: 10,
    goal: 'Set the robot up for a match, wait 3 seconds, then pivot off the start line.',
    from: 'Start from your Challenge 2 program.',
    facts: [['Speed', '100%'], ['At stop', 'Brake'], ['Wait', '3 s'], ['Opening', 'right: 50, 1.6 rotations']],
    concept: ['The start rules', 'Robots start facing away from each other and must wait three seconds before moving. The first move has to be an arc at least as wide as the robot, or a drive to the white line followed by a spin. A pivot turn on one wheel is an arc, so it counts.'],
    code: {
      src: 'code/challenge-3.svg',
      steps: [
        ['set movement speed to 100 %', 'movement', 'Change 50 to 100. In a match you want all the speed and pushing power you can get.'],
        ['set movement motors to brake at stop', 'moremovement', 'Snap it under the speed block. Brake makes the wheels lock when they stop, so the robot is harder to push. ' + MORE_MOVEMENT],
        ['wait 3 seconds', 'control', 'Snap it under the brake block, before the turn.'],
        ['move right: 50 for 1.6 rotations', 'movement', 'Your turn block from Challenge 2, changed to 1.6 rotations so the robot ends up angled off the line.'],
      ],
    },
    test: 'Press play and count out loud. The robot should sit still for three seconds, then swing off to the right.',
    match: 'Moving before three seconds is up breaks the rules. With the wait in the program, the robot can never jump the start, even if you press play early.',
    stuck: [
      ['It moves straight away.', 'Check the wait block is above the move block, not below it.'],
      ['I cannot find the brake block.', MORE_MOVEMENT],
      ['It still drives at half speed.', 'Make sure the speed block says 100, not 50.'],
    ],
    further: 'Make a second version that turns left instead. Having two openings means you can pick one that suits each opponent.',
  },
  {
    n: 4,
    title: 'Spin to search',
    minutes: 10,
    goal: 'After the opening, make the robot spin on the spot forever, looking for the opponent.',
    from: 'Start from your Challenge 3 program.',
    facts: [['Left wheel', '23%'], ['Right wheel', '-23%'], ['Loop', 'Forever']],
    concept: ['Loops', 'A forever block runs the blocks inside it again and again until you stop the program. Anything that needs checking all match long, like "can I see the opponent?", goes inside it.'],
    code: {
      src: 'code/challenge-4.svg',
      steps: [
        ['forever', 'control', 'Snap it under your opening move. It wraps around the blocks you put inside it.'],
        ['start moving at 23 -23 % speed', 'moremovement', 'Put it inside the forever loop. One wheel goes forward and the other goes backward, so the robot spins without going anywhere.'],
      ],
    },
    test: 'Press play. After the wait and the opening turn, the robot should keep turning slowly on the spot until you press stop.',
    match: 'The ultrasonic sensor only sees straight ahead. Spinning sweeps it around the whole ring, so sooner or later it points at the opponent.',
    stuck: [
      ['It drives in a circle instead of spinning.', 'One of the numbers is missing its minus sign. It should be 23 and -23.'],
      ['It spins too fast to stop in time.', 'Slower spins are easier to aim. Try 20 and -20.'],
      ['It spins once and stops.', 'The start moving block must be inside the forever loop, not under it.'],
    ],
    further: 'Try 40 and -40. Does a faster spin find the opponent sooner, or does the robot turn past it before it can react?',
  },
  {
    n: 5,
    title: 'See it, charge it',
    minutes: 15,
    goal: 'When the distance sensor sees something closer than 20 inches, charge at it until it is gone.',
    from: 'Start from your Challenge 4 program.',
    facts: [['Sensor port', 'E'], ['Charge when', 'closer than 20 in'], ['Stop when', 'farther than 20 in']],
    concept: ['How the ultrasonic sensor works', 'Think of a bat. The sensor sends out a sound too high for people to hear, and listens for the echo. The quicker the echo comes back, the closer the object is.'],
    code: {
      src: 'code/challenge-5.svg',
      steps: [
        ['if then', 'control', 'Put it inside the forever loop, under the spin block.'],
        ['E is closer than 20 in', 'sensors', 'Drop it into the if block\'s gap. Pick port E and inches.'],
        ['repeat until', 'control', 'Put it inside the if block. It keeps going until its condition comes true.'],
        ['E is farther than 20 in', 'sensors', 'Drop it into the repeat until gap.'],
        ['start moving ↑', 'movement', 'Put it inside the repeat until loop, so the robot drives forward while the opponent is still in front.'],
      ],
    },
    test: 'Press play and hold a book about a foot in front of the robot as it spins past. It should stop spinning and drive at the book. Pull the book away and it should go back to spinning.',
    match: 'This is how the robot attacks. It drives at full speed for as long as the opponent is in front of it, which is what pushes them out.',
    stuck: [
      ['It never charges.', 'Check the sensor is plugged into port E and the blocks say E. Then check the unit is in, not cm.'],
      ['It charges at nothing.', 'The sensor may be seeing a wall or a table leg. Test in an open space, or try 15 instead of 20.'],
      ['It charges forever.', 'The repeat until block needs the farther than condition, not closer than.'],
    ],
    further: 'Try 10 in and then 30 in instead of 20. Which one finds the opponent fastest without chasing things outside the ring?',
  },
  {
    n: 6,
    title: 'Stay in the ring',
    minutes: 15,
    goal: 'When the light sensor sees the white edge of the ring, back away from it.',
    from: 'Start from your Challenge 5 program.',
    facts: [['Sensor port', 'C'], ['Edge color', 'White'], ['Back up', '1 rotation']],
    concept: ['How the light sensor works', 'It shines light down at the mat and measures how much bounces back, the same way your eyes see color. The black mat reflects very little; the white edge reflects a lot.'],
    code: {
      src: 'code/challenge-6.svg',
      steps: [
        ['or', 'operators', 'First, make the charge stop at the edge: drag an or block into the repeat until gap and put your farther than block on its left side.'],
        ['C is color white', 'sensors', 'Put it on the right side of the or. Now the charge ends if the opponent is gone or the robot reaches the white line, whichever happens first.'],
        ['if then', 'control', 'A second if block inside the forever loop, under the first one.'],
        ['C is color white', 'sensors', 'Drop another copy into the new if block.'],
        ['move ↓ for 1 rotations', 'movement', 'Put it inside the new if block, so the robot backs away from the edge.'],
      ],
      wide: true,
    },
    test: 'Put the robot near the edge of the ring, or on dark paper with a strip of white tape. When it reaches the white, it should stop and back up.',
    match: 'A robot that drives out of the ring loses, even if nobody pushed it. Watching the edge keeps the robot from beating itself.',
    stuck: [
      ['It drives over the line.', 'Check the sensor is plugged into port C and looks straight down, close to the mat.'],
      ['It backs up all the time.', 'The color is set to something other than white, or the mat in your room is too light. Test on the real ring.'],
      ['It stops at the edge but does not back up.', 'The move back block must be inside the second if block.'],
    ],
    further: 'White pieces on the front of your robot can trick an opponent\'s light sensor into backing away. Where would you put them?',
  },
  {
    n: 7,
    title: 'Feel a hit',
    minutes: 10,
    goal: 'When the force sensor is pressed, back away and start searching again.',
    from: 'Start from your Challenge 6 program.',
    facts: [['Sensor port', 'F'], ['Trigger', 'Pressed'], ['Back up', '1 rotation']],
    code: {
      src: 'code/challenge-7.svg',
      steps: [
        ['if then', 'control', 'A third if block inside the forever loop, under the edge check.'],
        ['F is pressed', 'sensors', 'Drop it into the if block. Pick port F and pressed.'],
        ['move ↓ for 1 rotations', 'movement', 'Put it inside, so a hit makes the robot back off.'],
      ],
      wide: true,
    },
    test: 'Press play and push the force sensor with your finger while the robot spins. It should back up, then go back to spinning.',
    match: 'If something hits the robot where the distance sensor cannot see, the force sensor feels it. Backing off gets the robot out of trouble so it can turn and find the opponent.',
    stuck: [
      ['Nothing happens when I press it.', 'Check the sensor is in port F and the block says F and pressed.'],
      ['It reacts late.', 'The robot only checks the force sensor when it gets to that if block. While it is charging, the repeat until loop is running instead.'],
    ],
    further: 'You now have the whole match in one program. Run it against another team\'s robot. What does your robot do badly?',
  },
  {
    n: 8,
    title: 'Put it together',
    minutes: 20,
    goal: 'Split your program into messages that start each behavior, the way our robot\'s Full Sumo Code does.',
    from: 'Start from your Challenge 7 program, or open the Full Sumo Code and compare it with yours.',
    facts: [['Messages', 'Opening, Seek Sequence'], ['Variable', 'Start Sequence']],
    concept: ['Broadcasts', 'A broadcast block sends a message, and every "when I receive" stack for that message starts running. Once a forever loop is going it cannot be restarted, but a broadcast can start a stack over from the top. That lets the robot jump back to searching after each charge, edge or hit.'],
    code: {
      src: 'code/full.svg',
      steps: [
        ['set Start Sequence to YES', 'variables', 'Make a variable called Start Sequence. Set it to YES at the top of setup and to NO at the end. The search only runs once it is NO, so it cannot start before setup is done.'],
        ['broadcast Opening', 'events', 'At the end of setup, send the Opening message instead of moving straight away.'],
        ['when I receive Opening', 'events', 'A new stack: the opening move, then broadcast Seek Sequence.'],
        ['when I receive Seek Sequence', 'events', 'Another new stack. Move your forever loop under it and wrap everything inside in "if Start Sequence = NO".'],
        ['broadcast Seek Sequence', 'events', 'Add one after the charge, the back-up from the edge and the back-up from a hit, so the search starts over each time.'],
      ],
      wide: true,
    },
    test: 'Run it in the ring against another robot. It should behave like Challenge 7, but go straight back to searching after every charge, edge or hit.',
    match: 'This is the program our robot competes with. Splitting it into messages makes each behavior easy to find and change on its own.',
    stuck: [
      ['It starts searching before the opening.', 'Check Start Sequence is set to NO only at the end of setup, and the seek stack checks for NO.'],
      ['Nothing happens after the opening.', 'The Opening stack must end with broadcast Seek Sequence, spelled exactly the same as the when I receive block.'],
    ],
    further: 'Our Full Sumo Code has no wait 3 seconds block. Where would you add one so it follows the start rules?',
  },
]
