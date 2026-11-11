// The learn path: one entry per challenge. Version 2 (class feedback, November 2026): every
// program keeps only the blocks its lesson needs, each sensor gets a short program of its own
// before it joins the match program, and broadcasts are introduced before they are relied on.
// Block pictures come from Spike Code Segments/Challenges v2/*.llsp3 (written by
// `node scripts/make-challenges.mjs`, then opened and downloaded again from the SPIKE web app so
// the app draws the blocks) via `npm run code`.
//
// Fields:
//   title    what the robot does when it works
//   day      which class day it belongs to (2 = the Day 2 page; later = after Day 2)
//   minutes  rough class time
//   goal     one sentence: what to build
//   from     what to start from, when it is not a fresh project
//   facts    [label, value] tiles, the numbers students type into blocks
//   concept  optional [heading, text]: how a sensor or block works, before building with it
//   legend   true to show what the block colors mean (the first challenge)
//   walk     optional click-through id from src/walkthroughs.js, shown before the build
//   code     src (block picture) + steps: [block text, palette category, note] for the blocks
//            this challenge adds, in the order they are dragged in; `wide` scrolls on phones
//   test     what the robot should do when it runs
//   match    where this shows up in a real match
//   stuck    [problem, fix] pairs, shown under "Stuck?"
//   further  an optional extra for pairs who finish early

export const BEFORE = [
  'Plug every cable into its port: A left wheel, B right wheel, C and D light sensors, E distance sensor, F force sensor.',
  'Open spike.legoeducation.com, pick SPIKE Prime and start a Word Blocks project named with your team name plus "Sumo". The Day 2 page has a click-through for every step.',
  'Connect the hub with Bluetooth. You will keep adding to this one project, or start a fresh one when a challenge says so.',
]

// Blocks from the More Movement extension are hidden until it is switched on.
const MORE_MOVEMENT = 'More Movement blocks are hidden at first: click the extensions button in the bottom left corner and pick More Movement. The click-through above shows where.'

// The blocks every program starts with.
const SETUP_STEPS = (speed, note) => [
  ['when program starts', 'events', 'It is already on the canvas. Every other block snaps under it.'],
  ['set movement motors to A+B', 'movement', 'A is the left wheel and B the right, looking from the back of the robot.'],
  ['set movement speed to ' + speed + ' %', 'movement', note],
]

export const CHALLENGES = [
  {
    n: 1,
    day: 2,
    title: 'Drive forward and back',
    minutes: 12,
    goal: 'Make the robot drive forward 10 inches, stop, and drive back to where it started.',
    facts: [['Drive motors', 'A + B'], ['Speed', '50%'], ['One rotation', '17.5 cm'], ['Distance', '10 in']],
    legend: true,
    concept: ['Start at the top', 'A program only runs the blocks snapped under a "when program starts" block, from the top down. Every program you write needs one at the top. Blocks lying loose on the canvas never run.'],
    code: {
      src: 'code/challenge-1.svg',
      steps: [
        ...SETUP_STEPS(50, 'Speed is a percent out of 100. In a match we use speeds close to 100 to catch the other robot, but 50 is easier to watch while you test.'),
        ['set 1 motor rotation to 17.5 cm moved', 'movement', 'Turns wheel rotations into distance, so the robot can count inches. Sumo does not need it, but it makes this test easy to measure.'],
        ['move ↑ for 10 in', 'movement', 'Pick the up arrow, type 10, and change the unit to in.'],
        ['move ↓ for 10 in', 'movement', 'Same block with the down arrow, to come back.'],
      ],
    },
    test: 'Put the robot on the floor with room in front of it and press play. It should roll forward about 10 inches, stop, and roll back to its starting spot. Check it with a ruler.',
    match: 'Every move in a match, from the opening to backing away from the edge, is a movement block like these.',
    stuck: [
      ['Nothing happens.', 'Check the hub is connected, and that every block is snapped under "when program starts". Loose blocks never run.'],
      ['It drives backward when it should go forward.', 'The motor cables are swapped. Put the left wheel in A and the right wheel in B.'],
      ['It goes too far or not far enough.', 'Your wheels may not be 17.5 cm around. Measure across a wheel in cm and multiply by 3.14, then put that number in the rotation block.'],
    ],
    further: 'Change the speed to 100% and run it again. Does it still stop at 10 inches? If it slides past, why might that be?',
  },
  {
    n: 2,
    day: 2,
    title: 'Turn 90 degrees',
    minutes: 8,
    goal: 'Make the robot pivot on one wheel until it has turned a quarter of the way round.',
    from: 'Keep the first three blocks from Challenge 1 and take off the rotation block and both move blocks.',
    facts: [['Steering', 'right: 50'], ['Rotations', '1.2 to start'], ['Turn', 'About 90°']],
    concept: ['How steering works', 'The steering dial goes from left: 100 to right: 100. At 0 both wheels turn together and the robot goes straight. At right: 50 the right wheel stops and the left wheel pushes the robot round it, a pivot turn. At right: 100 the wheels turn opposite ways and the robot spins on the spot.'],
    code: {
      src: 'code/challenge-2.svg',
      steps: [
        ['move right: 50 for 1.2 rotations', 'movement', 'Drag in a move block, click the arrow and switch it to the steering dial, then set it to right: 50. Change the unit to rotations and type 1.2.'],
      ],
    },
    test: 'Mark where the robot starts with a piece of tape along its side and press play. It should swing round until it faces sideways, at a right angle to the tape.',
    match: 'The robot\'s opening move is this exact block with a different number. Turning away at the start gets it off the line at an angle.',
    stuck: [
      ['It does not turn exactly 90 degrees.', '1.2 rotations is only a first guess. Add a little if it turns too short, take a little off if it turns too far, and test again. Every robot needs its own number.'],
      ['It turns left instead of right.', 'The dial is on the left side. Drag it to right: 50.'],
      ['It drives in a wide curve.', 'The dial is somewhere between 0 and 50. Set it exactly to right: 50 so one wheel stops.'],
    ],
    further: 'Use four move-and-turn pairs to drive the robot round a square and back to where it started.',
  },
  {
    n: 3,
    day: 2,
    title: 'Wait, then make a legal opening',
    minutes: 8,
    goal: 'Wait 3 seconds, then pivot off the start line.',
    from: 'Start from your Challenge 2 program.',
    facts: [['Speed', '100%'], ['Wait', '3 s'], ['Opening', 'right: 50, 1.6 rotations']],
    concept: ['The start rules', 'Robots start facing away from each other and must wait three seconds before moving. The first move has to be an arc at least as wide as the robot, or a drive to the white line followed by a spin. A pivot turn on one wheel is an arc, so it counts.'],
    code: {
      src: 'code/challenge-3.svg',
      steps: [
        ['set movement speed to 100 %', 'movement', 'Change 50 to 100. In a match you want all the speed and pushing power you can get.'],
        ['wait 3 seconds', 'control', 'Snap it under the speed block, before the turn.'],
        ['move right: 50 for 1.6 rotations', 'movement', 'Your turn block from Challenge 2, changed to 1.6 rotations so the robot ends up angled off the line.'],
      ],
    },
    test: 'Press play and count out loud. The robot should sit still for three seconds, then swing off to the right.',
    match: 'Moving before three seconds is up breaks the rules. With the wait in the program, the robot can never jump the start.',
    stuck: [
      ['It moves straight away.', 'Check the wait block is above the move block, not below it.'],
      ['It still drives at half speed.', 'Make sure the speed block says 100, not 50.'],
    ],
    further: 'Make a second version that turns left instead. Having two openings means you can pick one that suits each opponent.',
  },
  {
    n: 4,
    day: 2,
    title: 'Now add the spin!',
    minutes: 8,
    goal: 'After the opening, make the robot spin on the spot and keep spinning.',
    from: 'Start from your Challenge 3 program.',
    facts: [['Left wheel', '23%'], ['Right wheel', '-23%'], ['Loop', 'Forever']],
    concept: ['Loops', 'A forever block runs the blocks inside it again and again until you stop the program. Anything that needs checking all match long, like "can I see the opponent?", will go inside it.'],
    walk: 'extensions',
    code: {
      src: 'code/challenge-4.svg',
      steps: [
        ['forever', 'control', 'Snap it under your opening move. It wraps around the blocks you put inside it.'],
        ['start moving at 23 -23 % speed', 'moremovement', 'Put it inside the forever loop. One wheel goes forward and the other backward, so the robot spins without going anywhere. ' + MORE_MOVEMENT],
      ],
    },
    test: 'Press play. After the wait and the opening turn, the robot should keep turning slowly on the spot until you press stop.',
    match: 'The distance sensor only sees straight ahead. Spinning sweeps it around the whole ring, so sooner or later it points at the opponent.',
    stuck: [
      ['It drives in a circle instead of spinning.', 'One of the numbers is missing its minus sign. It should be 23 and -23.'],
      ['I cannot find the block.', MORE_MOVEMENT],
      ['It spins once and stops.', 'The start moving block must be inside the forever loop, not under it.'],
    ],
    further: 'Try 40 and -40. Does a faster spin look around the ring sooner?',
  },
  {
    n: 5,
    day: 2,
    title: 'Meet the eyes',
    minutes: 10,
    goal: 'Make the robot drive toward your hand when it is close, and stop when you pull it away.',
    from: 'Start a new project for this one, so the sensor is the only thing going on.',
    facts: [['Sensor port', 'E'], ['Close means', 'under 20 in'], ['Speed', '50%']],
    concept: ['How the distance sensor works', 'The two round "eyes" are the ultrasonic sensor. Think of a bat: it sends out a sound too high for people to hear and listens for the echo. The quicker the echo comes back, the closer the object is.'],
    code: {
      src: 'code/challenge-5.svg',
      steps: [
        ...SETUP_STEPS(50, 'Half speed, so it is easy to watch.'),
        ['forever', 'control', 'Snap it under the speed block.'],
        ['if then else', 'control', 'Put it inside the forever loop. It has two slots: one for when the answer is yes, one for when it is no.'],
        ['E is closer than 20 in', 'sensors', 'Drop it into the gap at the top of the if block. Pick port E and inches.'],
        ['start moving ↑', 'movement', 'Into the top slot: something is close, so drive at it.'],
        ['stop moving', 'movement', 'Into the else slot: nothing is close, so stop.'],
      ],
    },
    test: 'Press play and hold your hand about a foot in front of the sensor. The robot should drive toward it. Pull your hand away and it should stop.',
    match: 'This is how the robot finds its opponent: anything closer than 20 inches is the other robot.',
    stuck: [
      ['It never moves.', 'Check the sensor is plugged into port E and the block says E. Then check the unit is in, not cm.'],
      ['It drives at nothing.', 'The sensor may be seeing a wall or a table leg. Test in an open space.'],
      ['It never stops.', 'The stop moving block has to be in the else slot, not under the if block.'],
    ],
    further: 'Try 10 in, then 30 in. How close does your hand need to be each time?',
  },
  {
    n: 6,
    day: 2,
    title: 'Spin, see, charge',
    minutes: 10,
    goal: 'Spin to search, and when the sensor sees something, charge at it until it is gone.',
    from: 'Start a new project. This one leaves out the wait and the opening, so you can test the search on its own.',
    facts: [['Sensor port', 'E'], ['Charge when', 'closer than 20 in'], ['Stop when', 'farther than 20 in']],
    concept: ['Brake at stop', 'With brake at stop, the wheels lock the moment the robot stops moving, instead of rolling on. When the robot loses sight of its opponent it stops dead and starts searching straight away, so it reacts faster.'],
    code: {
      src: 'code/challenge-6.svg',
      steps: [
        ...SETUP_STEPS(100, 'Full speed: a charge needs all the pushing power it can get.'),
        ['set movement motors to brake at stop', 'moremovement', 'Snap it under the speed block. ' + MORE_MOVEMENT],
        ['forever', 'control', 'Under the brake block.'],
        ['start moving at 23 -23 % speed', 'moremovement', 'Your spin from Challenge 4, inside the forever loop.'],
        ['if then', 'control', 'Under the spin, still inside the forever loop.'],
        ['E is closer than 20 in', 'sensors', 'Drop it into the if block.'],
        ['repeat until', 'control', 'Put it inside the if block. It keeps going until its condition comes true.'],
        ['E is farther than 20 in', 'sensors', 'Drop it into the repeat until gap.'],
        ['start moving ↑', 'movement', 'Inside the repeat until loop, so the robot drives forward while the opponent is still in front.'],
      ],
    },
    test: 'Press play and hold a book about a foot in front of the robot as it spins past. It should stop spinning and drive at the book. Pull the book away and it should go back to spinning.',
    match: 'This is how the robot attacks. It drives at full speed for as long as the opponent is in front of it, which is what pushes them out.',
    stuck: [
      ['It never charges.', 'Check port E and inches, the same as Challenge 5.'],
      ['It charges forever.', 'The repeat until block needs farther than, not closer than.'],
      ['It spins too fast to stop in time.', 'Slower spins are easier to aim. Try 20 and -20.'],
    ],
    further: 'Try 15 in and 30 in instead of 20. Which one finds the opponent fastest without chasing things outside the ring?',
  },
  {
    n: 7,
    day: 2,
    title: 'Send a message',
    minutes: 5,
    goal: 'Start the spin with a broadcast message instead of snapping it under the setup blocks.',
    from: 'Start a new project.',
    facts: [['Message', 'seeking'], ['Stacks', '2']],
    concept: ['Broadcasts', 'A broadcast block sends a message. Every "when I receive" stack for that message starts running from its top. A forever loop can never be restarted once it is going, but a broadcast can start a stack again whenever you like. That is how the robot will go back to searching after every charge.'],
    code: {
      src: 'code/challenge-7.svg',
      wide: true,
      steps: [
        ...SETUP_STEPS(100, 'Full speed, the same as Challenge 6.'),
        ['broadcast seeking', 'events', 'Snap it under the speed block. Click the message name, choose New message and call it seeking.'],
        ['when I receive seeking', 'events', 'A new stack of its own, anywhere on the canvas. It does not snap under anything.'],
        ['forever', 'control', 'Under the when I receive block.'],
        ['start moving at 23 -23 % speed', 'moremovement', 'Your spin, inside the forever loop.'],
      ],
    },
    test: 'Press play. The robot should spin, just like Challenge 4 without the opening. The setup stack runs, sends seeking, and the second stack starts.',
    match: 'Messages let one part of the program start another. The next challenge uses one to restart the search after every charge.',
    stuck: [
      ['Nothing spins.', 'The message names must match exactly. Both blocks should say seeking.'],
      ['The second stack does not start.', 'Check broadcast seeking is snapped under the setup blocks, not lying loose.'],
    ],
    further: 'Add a second message called dance, and send it from the seeking stack after 3 seconds of spinning. What could a dance stack do?',
  },
  {
    n: 8,
    day: 2,
    title: 'Seek and charge on repeat',
    minutes: 10,
    goal: 'Put the search and the charge in the seeking stack, and send seeking again after every charge so the search starts over.',
    from: 'Start from your Challenge 7 program and bring in the charge from Challenge 6.',
    facts: [['Message', 'seeking'], ['Sensor port', 'E'], ['Charge when', 'closer than 20 in']],
    code: {
      src: 'code/challenge-8.svg',
      wide: true,
      steps: [
        ['set movement motors to brake at stop', 'moremovement', 'Into the setup stack, above broadcast seeking.'],
        ['if E is closer than 20 in', 'control', 'Under the spin, inside the forever loop, with the sensor block in its gap. The same as Challenge 6.'],
        ['repeat until E is farther than 20 in', 'control', 'Inside the if block, with start moving ↑ inside it. Also the same as Challenge 6.'],
        ['broadcast seeking', 'events', 'Under the repeat until loop, still inside the if block. When the charge ends, this sends seeking again and the search starts over from the top. This block is what recycles the code.'],
      ],
    },
    test: 'Press play and hold a book in front of the robot as it spins. It should charge, and when you pull the book away it should go straight back to spinning.',
    match: 'This is the heart of the match program: search, charge, search again. Every sensor you add later ends with broadcast seeking too.',
    stuck: [
      ['It charges once, then stops for good.', 'The broadcast seeking block has to be under the repeat until loop, inside the if block.'],
      ['It never charges.', 'Check port E and inches, the same as Challenge 5.'],
    ],
    further: 'Where else could a broadcast seeking be useful? Think about what the robot should do after it backs away from something.',
  },
  {
    n: 9,
    day: 2,
    title: 'Get match-ready',
    minutes: 5,
    goal: 'Add the 3-second wait and the opening to the setup stack, so the program follows the start rules.',
    from: 'Start from your Challenge 8 program.',
    facts: [['Wait', '3 s'], ['Opening', 'right: 50, 1.6 rotations']],
    code: {
      src: 'code/challenge-9.svg',
      wide: true,
      steps: [
        ['wait 3 seconds', 'control', 'In the setup stack, under brake at stop.'],
        ['move right: 50 for 1.6 rotations', 'movement', 'Your opening from Challenge 3, under the wait and above broadcast seeking.'],
      ],
    },
    test: 'Put the robot in the ring and press play. It should wait 3 seconds, pivot off the line, then start searching.',
    match: 'This is the program you take into the ring today.',
    stuck: [
      ['It searches before the opening.', 'broadcast seeking must be the last block in the setup stack, under the opening move.'],
    ],
    further: 'Make a second copy with a left opening, so you can pick the better one for each opponent.',
  },
  {
    n: 10,
    day: 3,
    title: 'Meet the light sensor',
    minutes: 10,
    goal: 'Make the robot back away when its light sensor sees white.',
    from: 'Start a new project, so the light sensor is the only thing going on.',
    facts: [['Sensor port', 'C or D'], ['Edge color', 'White'], ['Back up', '1 rotation']],
    concept: ['How the light sensor works', 'It shines light down at the mat and measures how much bounces back, the same way your eyes see color. The black mat reflects very little; the white edge reflects a lot.'],
    code: {
      src: 'code/challenge-10.svg',
      steps: [
        ...SETUP_STEPS(50, 'Half speed, so it is easy to watch.'),
        ['forever', 'control', 'Under the speed block.'],
        ['if then', 'control', 'Inside the forever loop.'],
        ['C is color white', 'sensors', 'Drop it into the if block. Pick the port your light sensor is in: C or D.'],
        ['move ↓ for 1 rotations', 'movement', 'Inside the if block, so seeing white makes the robot back away.'],
      ],
    },
    test: 'Press play and slide the robot by hand onto a strip of white tape. As soon as the sensor reaches the white, the robot should back away by itself.',
    match: 'A robot that drives out of the ring loses, even if nobody pushed it. Watching for white keeps the robot from beating itself.',
    stuck: [
      ['It does not back up.', 'Check the port in the block matches the sensor you are testing, C or D, and that the sensor looks straight down, close to the mat.'],
      ['It backs up all the time.', 'The color is set to something other than white, or the floor is too light. Test on the real ring or dark paper.'],
    ],
    further: 'Change the port to the other light sensor. Does the robot react the same way?',
  },
  {
    n: 11,
    day: 3,
    title: 'Stay in the ring',
    minutes: 15,
    goal: 'Add the light sensor to the match program: stop a charge at the white line, and back away from it.',
    from: 'Start from your Challenge 9 program.',
    facts: [['Sensor port', 'C or D'], ['Edge color', 'White'], ['Then', 'broadcast seeking']],
    code: {
      src: 'code/challenge-11.svg',
      wide: true,
      steps: [
        ['or', 'operators', 'Drag an or block into the repeat until gap and put your farther than block on its left side.'],
        ['C is color white', 'sensors', 'Put it on the right side of the or. Now the charge ends if the opponent is gone or the robot reaches the white line, whichever happens first.'],
        ['if C is color white', 'control', 'A second if block in the forever loop, under the first one.'],
        ['move ↓ for 1 rotations', 'movement', 'Inside the new if block, to back away from the edge.'],
        ['broadcast seeking', 'events', 'Under the back-up, so the search starts over.'],
      ],
    },
    test: 'Put the robot near the edge of the ring and press play. When it reaches the white line it should stop, back up, and go back to searching.',
    match: 'Now the robot can charge as hard as it likes without driving itself out.',
    stuck: [
      ['It drives over the line.', 'Check the sensor port in both blocks and that the or block is in the repeat until gap.'],
      ['It backs up but then stops.', 'The broadcast seeking must be inside the new if block, under the back-up.'],
    ],
    further: 'White pieces on the front of your robot can trick an opponent\'s light sensor into backing away. Where would you put them?',
  },
  {
    n: 12,
    day: 3,
    title: 'Feel a hit',
    minutes: 10,
    goal: 'Make the robot back away when its force sensor is pressed.',
    from: 'Start a new project, so the force sensor is the only thing going on.',
    facts: [['Sensor port', 'F'], ['Trigger', 'Pressed'], ['Back up', '1 rotation']],
    code: {
      src: 'code/challenge-12.svg',
      steps: [
        ...SETUP_STEPS(50, 'Half speed, so it is easy to watch.'),
        ['forever', 'control', 'Under the speed block.'],
        ['if then', 'control', 'Inside the forever loop.'],
        ['F is pressed', 'sensors', 'Drop it into the if block. Pick port F and pressed.'],
        ['move ↓ for 1 rotations', 'movement', 'Inside the if block, so a hit makes the robot back off.'],
      ],
    },
    test: 'Press play and push the force sensor with your finger. The robot should back up.',
    match: 'If something hits the robot where the distance sensor cannot see, the force sensor feels it.',
    stuck: [
      ['Nothing happens when I press it.', 'Check the sensor is in port F and the block says F and pressed.'],
    ],
    further: 'Try "is hard pressed" instead of "is pressed". When would you want the robot to ignore a light bump?',
  },
  {
    n: 13,
    day: 3,
    title: 'Watch the edge and feel hits',
    minutes: 10,
    goal: 'Add the force sensor to your Stay in the ring program.',
    from: 'Start from your Challenge 11 program.',
    facts: [['Sensor port', 'F'], ['Back up', '1 rotation'], ['Then', 'broadcast seeking']],
    code: {
      src: 'code/challenge-13.svg',
      wide: true,
      steps: [
        ['if F is pressed', 'control', 'A third if block in the forever loop, under the edge check.'],
        ['move ↓ for 1 rotations', 'movement', 'Inside it, to back off after a hit.'],
        ['broadcast seeking', 'events', 'Under the back-up, so the robot starts searching again.'],
      ],
    },
    test: 'Press play and push the force sensor while the robot spins. It should back up, then go back to spinning.',
    match: 'The robot now reacts to everything it can sense: the opponent ahead, the edge below and a hit from the side.',
    stuck: [
      ['It reacts late.', 'The robot only checks the force sensor when it reaches that if block. While it is charging, the repeat until loop is running instead.'],
    ],
    further: 'Run it against another team\'s robot. What does your robot do badly?',
  },
  {
    n: 14,
    day: 3,
    title: 'Keep a number in a variable',
    minutes: 10,
    goal: 'Store the charge distance in a variable, so you can change it in one place.',
    from: 'Start from your Challenge 5 program (Meet the eyes).',
    facts: [['Variable', 'Charge distance'], ['Value', '20']],
    concept: ['Variables', 'A variable is a named box that holds a value. Put the number in the box once, then use the box everywhere the number is needed. Change the box and every block that uses it changes too.'],
    code: {
      src: 'code/challenge-14.svg',
      steps: [
        ['set Charge distance to 20', 'variables', 'Click Make a Variable and name it Charge distance. Snap its set block under when program starts.'],
        ['Charge distance', 'variables', 'Drag the round Charge distance block into the number slot of E is closer than, in place of 20.'],
      ],
    },
    test: 'It should work exactly like Challenge 5. Then change the set block to 10 and test again: the robot should only follow a hand that is very close.',
    match: 'The match program checks the distance in two places. With a variable, you tune both at once.',
    stuck: [
      ['It never moves.', 'Check the set block is above the forever loop and its value is a number, like 20.'],
    ],
    further: 'Use the Charge distance variable in your Challenge 13 program, in both distance blocks.',
  },
  {
    n: 15,
    day: 3,
    title: 'Put it together',
    minutes: 20,
    goal: 'Split the opening into its own message and guard the search with a variable, the way our robot\'s Full Sumo Code does.',
    from: 'Start from your Challenge 13 program, or open the Full Sumo Code and compare it with yours.',
    facts: [['Messages', 'Opening, Seek Sequence'], ['Variable', 'Start Sequence']],
    code: {
      src: 'code/full.svg',
      steps: [
        ['set Start Sequence to YES', 'variables', 'Make a variable called Start Sequence. Set it to YES at the top of setup and to NO at the end. The search only runs once it is NO, so it cannot start before setup is done.'],
        ['broadcast Opening', 'events', 'At the end of setup, send the Opening message instead of moving straight away.'],
        ['when I receive Opening', 'events', 'A new stack: the opening move, then broadcast Seek Sequence.'],
        ['if Start Sequence = NO', 'control', 'Wrap everything inside the seeking loop in it.'],
      ],
      wide: true,
    },
    test: 'Run it in the ring against another robot. It should behave like Challenge 13, with the opening as its own stack.',
    match: 'This is the program our robot competes with. Splitting it into messages makes each behavior easy to find and change on its own.',
    stuck: [
      ['It starts searching before the opening.', 'Check Start Sequence is set to NO only at the end of setup, and the seek stack checks for NO.'],
      ['Nothing happens after the opening.', 'The Opening stack must end with broadcast Seek Sequence, spelled exactly the same as the when I receive block.'],
    ],
    further: 'Our Full Sumo Code has no wait 3 seconds block. Where would you add one so it follows the start rules?',
  },
]
