// Day 2 of the class (day2.html): the robots are built, so this day goes from plugging in the
// wires to matches in the ring. A 2-hour session, taught from the projector while pairs follow
// along on their own laptops in the SPIKE web app (spike.legoeducation.com).
//
// App wording (button and menu names) is copied from the SPIKE app's own English strings, so it
// matches what students see on screen. Ports: A left wheel + B right wheel (seen from behind),
// C + D light, E ultrasonic, F force. The challenges themselves are the day: 2 entries in
// src/challenges.js.

// The day at a glance. `id` is the section on this page, `ch` a learn-path challenge number.
// Minutes add up to 120.
export const AGENDA = [
  { label: 'Wires', min: 10, id: 'ports' },
  { label: 'Connect', min: 10, id: 'connect' },
  { label: 'Name it', min: 5, id: 'hub' },
  { label: 'Drive', min: 12, ch: 1 },
  { label: 'Turn', min: 8, ch: 2 },
  { label: 'Opening', min: 8, ch: 3 },
  { label: 'Spin', min: 8, ch: 4 },
  { label: 'Break', min: 5, brk: true },
  { label: 'Eyes', min: 10, ch: 5 },
  { label: 'Charge', min: 10, ch: 6 },
  { label: 'Message', min: 5, ch: 7 },
  { label: 'Seek', min: 10, ch: 8 },
  { label: 'Ready', min: 5, ch: 9 },
  { label: 'Matches', min: 14, id: 'matches' },
]

// One card per device: the ghosted render shows where it sits on the robot.
export const PORTS = [
  {
    ports: [['A', 'Left wheel motor'], ['B', 'Right wheel motor']],
    name: 'Drive motors',
    image: 'model/wheels.webp',
    note: 'Left and right as you look at the robot from the back, with its sensors pointing away from you.',
  },
  {
    ports: [['C', 'Light sensor'], ['D', 'The other light sensor']],
    name: 'Light sensors',
    image: 'model/light.webp',
    note: 'The two sensors at the front corners, looking down at the mat. Either one can go in C.',
  },
  {
    ports: [['E', 'Distance sensor']],
    name: 'Ultrasonic sensor',
    image: 'model/ultrasonic.webp',
    note: 'The sensor with two round "eyes", facing forward.',
  },
  {
    ports: [['F', 'Force sensor']],
    name: 'Touch sensor',
    image: 'model/touch.webp',
    note: 'Plug it in so the robot is ready for later, even though today\'s code does not use it.',
  },
]

export const PORT_CHECKS = [
  'Every letter is printed on the hub next to its port. Match the letter, not the position.',
  'Push each plug in until it clicks, then give the cable a gentle tug. It should stay put.',
  'Run the cables through the clips, away from the wheels, so a wheel cannot pull one out.',
]

// These two only appear with a hub connected, so they are steps without screenshots.
// Wording from the app: the hub panel's "Rename", "Give your Hub a unique name.", "Done",
// and its menu's "Delete all programs".
export const RENAME_HUB = [
  'With the hub connected, click the hub picture at the top of the project, where the Connect button was.',
  'Click Rename, type your team name, and click Done. Now your robot is easy to find in the Bluetooth list next time.',
]
export const CLEAR = [
  'In the same hub panel, open the menu (···) and click Delete all programs.',
  'Click Yes, delete. Your project on the laptop is safe: this only empties the hub.',
]
export const CLEAR_DONT = 'Do not click Reset settings or Update. Neither one is needed today.'

export const MATCH_STEPS = [
  'Put your Challenge 9 program on the hub (see the picture), then unplug the cable if you used one.',
  'Put both robots in the middle of the ring, back to back, facing away from each other.',
  'On "go", both drivers press the center button on their hub and step back. Your code waits 3 seconds for you.',
  'Hands off until the match ends. First robot to touch the floor outside the ring loses.',
]

// For the teacher only, in the fold-out at the bottom.
export const PREP = [
  'Charge every hub the night before. A low battery makes the robot slow and weak in the ring.',
  'Rename every hub before class if you can (one cable connection each). Ten hubs all called the same thing make the Bluetooth list confusing.',
  'Practice a match start on one robot: download the program, unplug, and press the center button. Check it runs the program you just downloaded.',
  'Have Chrome or Edge on every laptop: the web app needs it for Bluetooth. Keep a few USB cables as a backup.',
  'Set up the ring.',
]

export const PACING = [
  ['Behind at 1:20?', 'Skip Challenges 7 and 8. Add the wait and the opening to the top of Challenge 6 and compete with that.'],
  ['A pair is far ahead?', 'Send them to "Go further" at the bottom of each challenge, or on to Challenge 10.'],
  ['Bluetooth will not find the hub?', 'Check the Bluetooth button is flashing, and only one laptop is trying to connect to that hub. Still stuck: use the cable.'],
  ['Partners fighting over the mouse?', 'One drives the mouse, one reads the steps out loud. Swap after every challenge.'],
]
