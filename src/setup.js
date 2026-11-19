// Getting a robot ready to code: the Wiring page (wiring.html) and the Connecting page
// (connect.html). Students use the SPIKE web app (spike.legoeducation.com) and connect by
// Bluetooth, with the USB cable as a backup.
//
// App wording (button and menu names) is copied from the SPIKE app's own English strings, so it
// matches what students see on screen. Ports: A left wheel + B right wheel (seen from behind),
// C + D light, E ultrasonic, F force.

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
    note: 'Plug it in now so the robot is ready for the later challenges that use it.',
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
export const CLEAR_DONT = 'Do not click Reset settings or Update. Neither one is needed.'
