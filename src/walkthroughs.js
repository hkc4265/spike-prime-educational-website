// Click-through walkthroughs of the SPIKE web app (spike.legoeducation.com), one screenshot per
// click. Screenshots were taken from the real app at 1440 x 900 (November 2026) and live in
// public/app/. `ring` is the box to click, in % of the screenshot (x, y, w, h), drawn by
// src/ClickThrough.jsx. A step without `img` is a text-only card, for screens that only appear
// with a real hub connected (Chrome's pairing window).

export const WALKTHROUGHS = {
  project: {
    title: 'Start your project',
    steps: [
      { img: 'app/pick-prime.webp', ring: [66.6, 78.8, 18.6, 9.8], text: 'Go to spike.legoeducation.com and click SPIKE Prime.' },
      { img: 'app/welcome.webp', ring: [46.1, 86.8, 7.7, 6.3], text: 'First time on this laptop? Click Got it.' },
      { img: 'app/home.webp', ring: [25.7, 44.1, 7.1, 11.3], text: 'Click New Project.' },
      { img: 'app/new-dialog.webp', ring: [46.1, 46, 7.8, 12.4], text: 'Click Word Blocks, the middle one. The app starts on Icon Blocks, so check the blue moves to Word Blocks.' },
      { img: 'app/create.webp', ring: [46.1, 59.9, 7.9, 6], text: 'Click Create.' },
      { img: 'app/canvas.webp', ring: [16.6, 0.4, 2.2, 5.4], text: 'To name the project, click the three dots next to the X at the top.' },
      { img: 'app/menu.webp', ring: [12.8, 5.3, 9.8, 7.9], text: 'Click Rename project.' },
      { img: 'app/rename.webp', ring: [14.4, 19.1, 10.8, 3.3], text: 'Type your team name plus Sumo, for example Thunder Bots Sumo, then click Save.' },
    ],
  },
  connect: {
    title: 'Connect with Bluetooth',
    steps: [
      { img: 'app/named.webp', ring: [22.7, 5.6, 4.4, 8.8], text: 'Your project has its name. Now click Connect.' },
      { img: 'app/power-color.webp', ring: [32.6, 66.3, 8.9, 3.9], text: 'Turn the hub on with its big center button. If the button glows green, click Green. If it stays white, ask your teacher: the hub needs an update.' },
      { img: 'app/bluetooth.webp', ring: [74.2, 62.7, 7.2, 6.3], text: 'Press the Bluetooth button on the hub (top right, it starts flashing blue), then click Open.' },
      { text: 'A small window opens listing the hubs nearby. Click your hub\'s name, then click Pair. When the window closes, you are connected.' },
    ],
  },
  usb: {
    title: 'Connect with the cable',
    steps: [
      { img: 'app/named.webp', ring: [22.7, 5.6, 4.4, 8.8], text: 'Click Connect.' },
      { img: 'app/bluetooth.webp', ring: [76.8, 94.3, 14.4, 3.4], text: 'Click Green, then click Connect with the USB cable at the bottom right.' },
      { img: 'app/usb.webp', ring: [74.2, 62.7, 7.2, 6.3], text: 'Turn the hub on, plug the cable into the hub and the laptop, then click Open.' },
      { text: 'A small window lists the hub on the cable. Click it, then click Connect.' },
    ],
  },
  extensions: {
    title: 'Turn on More Movement blocks',
    steps: [
      { img: 'app/canvas-ext.webp', ring: [0, 92.9, 5.1, 6.1], text: 'Click the extensions button in the bottom left corner.' },
      { img: 'app/extensions.webp', ring: [65.4, 11.2, 26.4, 34.1], text: 'Click More Movement.' },
      { img: 'app/more-movement-added.webp', ring: [90.9, 1.7, 3, 4.8], text: 'A check mark means it is on. Close the window: a new pink More Movement section appears at the bottom of the block list.' },
    ],
  },
  download: {
    title: 'Put the program on the hub',
    steps: [
      { img: 'app/playmode.webp', ring: [75.7, 66.7, 20.8, 22.6], text: 'Click the small arrow next to the play button and check it says Download to Hub. Then press play: the program is saved on the hub and keeps working with the cable unplugged.' },
    ],
  },
}
