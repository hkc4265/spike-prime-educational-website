// One clean run through the SPIKE web app, saving a screenshot per step plus the box of the thing
// to click on it (spike/steps.json), so the site can draw its own highlight ring.
const puppeteer = (() => { try { return require('puppeteer-core') } catch { return require('C:/Users/HSIV/repos/pandora-to-spotify/node_modules/puppeteer-core') } })()
const fs = require('fs')
const S = process.argv[2] || 'app-screens'
const PROFILE = require('os').tmpdir() + '/spike-profile-flow'
fs.rmSync(PROFILE, { recursive: true, force: true })
fs.mkdirSync(S, { recursive: true })
const W = 1440, H = 900
const steps = []
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

;(async () => {
  const browser = await puppeteer.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: 'new', userDataDir: PROFILE, args: [`--window-size=${W},${H}`, '--hide-scrollbars'],
  })
  const page = (await browser.pages())[0]
  await page.setViewport({ width: W, height: H })
  page.on('dialog', async (d) => { console.log('DIALOG', d.type(), d.message()); steps.push({ dialog: d.type(), message: d.message() }); await (d.type() === 'prompt' ? d.accept('Thunder Bots Sumo') : d.accept()) })

  // the smallest visible element whose label matches `test` (string = exact, RegExp = match)
  async function find(test, root = 'body *') {
    const src = test instanceof RegExp ? { re: test.source, flags: test.flags } : { exact: test }
    return page.evaluate((src, root) => {
      const label = (e) => (e.getAttribute('aria-label') || e.innerText || e.getAttribute('title') || e.getAttribute('placeholder') || '').trim().replace(/\s+/g, ' ')
      const ok = (s) => (src.exact != null ? s === src.exact : new RegExp(src.re, src.flags).test(s))
      const els = [...document.querySelectorAll(root)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && ok(label(e)) })
      els.sort((a, b) => { const x = a.getBoundingClientRect(), y = b.getBoundingClientRect(); return x.width * x.height - y.width * y.height })
      if (!els[0]) return null
      const r = els[0].getBoundingClientRect()
      return { x: r.x, y: r.y, w: r.width, h: r.height }
    }, src, root)
  }
  async function waitFor(test, ms = 15000, root) {
    const t0 = Date.now()
    while (Date.now() - t0 < ms) { const b = await find(test, root); if (b) return b; await sleep(300) }
    throw new Error('not found: ' + test)
  }
  const box = (b, pad = 6) => ({ x: +((b.x - pad) / W * 100).toFixed(2), y: +((b.y - pad) / H * 100).toFixed(2), w: +((b.w + 2 * pad) / W * 100).toFixed(2), h: +((b.h + 2 * pad) / H * 100).toFixed(2) })
  async function shot(name, target, note) {
    await sleep(700)
    await page.screenshot({ path: `${S}/${name}.png` })
    steps.push({ name, target: target ? box(target) : null, note })
    console.log('shot', name, target ? JSON.stringify(box(target)) : '')
  }
  const click = (b) => page.mouse.click(b.x + b.w / 2, b.y + b.h / 2)
  async function listAll() {
    return page.evaluate(() => [...document.querySelectorAll('button, a, [role=button], [role=option], [role=menuitem], input, [role=dialog] *')]
      .filter((e) => e.getClientRects().length && (e.innerText || e.getAttribute('aria-label') || '').trim())
      .map((e) => (e.getAttribute('aria-label') || e.innerText).trim().replace(/\s+/g, ' ').slice(0, 60)))
  }

  try {
    await page.goto('https://spike.legoeducation.com/', { waitUntil: 'domcontentloaded' })
    let t = await waitFor(/^SPIKE Prime$/)
    await sleep(2500)
    await shot('s01-pick-prime', t)
    await click(t)

    t = await waitFor('GOT IT', 20000)
    await shot('s02-welcome', t)
    await click(t)

    t = await waitFor('New Project', 15000, 'button, [role=button], div')
    // the tile, not its caption: the tile is the 90x90 box above the caption
    t = await page.evaluate(() => { const e = [...document.querySelectorAll('button,[role=button]')].find((e) => (e.getAttribute('aria-label') || e.innerText || '').trim() === 'New Project'); const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height } })
    await shot('s03-home', t)
    await click(t)

    t = await waitFor('WORD BLOCKS')
    await shot('s04-new-dialog', t)
    await click(t)
    const create = await waitFor('CREATE')
    await shot('s05-create', create)
    await click(create)

    const dots = await waitFor('Open project settings', 20000)
    await sleep(2500)
    await shot('s06-canvas', dots)
    await click(dots)
    t = await waitFor(/rename project/i, 5000, '[role=option]')
    await shot('s07-menu', t)
    await click(t)
    await sleep(1200)
    // the name field: select what is there and type over it
    const field = await page.evaluate(() => { const e = [...document.querySelectorAll('input, [contenteditable=true]')].find((e) => e.getClientRects().length && e.getBoundingClientRect().y < 200); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height } })
    console.log('field', JSON.stringify(field))
    if (field) { await click(field); await page.keyboard.down('Control'); await page.keyboard.press('KeyA'); await page.keyboard.up('Control'); await page.keyboard.type('Thunder Bots Sumo', { delay: 25 }) }
    const save = await waitFor('SAVE')
    await shot('s08-rename', save)
    await click(save)

    const connect = await waitFor(/^Connect$/, 8000)
    await shot('s09-named', connect)
    await click(connect)
    await sleep(2000)
    console.log('connect screen:', JSON.stringify(await listAll()))
    const green = await waitFor(/^Green/, 5000, 'button, [role=button], a, div')
    await shot('s10-power-color', green)
    await click(green); await sleep(2500)
    console.log('after green:', JSON.stringify(await listAll()))
    await shot('s11-bluetooth', await waitFor('OPEN'))
    const usb = await waitFor('Connect with the USB cable')
    await click(usb); await sleep(2500)
    console.log('usb:', JSON.stringify(await listAll()))
    await shot('s12-usb', null)
    await page.mouse.click(1328, 28); await sleep(1500) // the dialog's X

    const play = await waitFor('Open play mode')
    await click(play); await sleep(1200)
    console.log('play mode:', JSON.stringify(await listAll()))
    await shot('s13-playmode', await find(/^Download$/i))
    await page.keyboard.press('Escape'); await click(play); await sleep(800)

    const ext = await waitFor('Show block extensions')
    await shot('s14-canvas-ext', ext)
    await page.mouse.click(31, 858); await sleep(2500)
    console.log('extensions:', JSON.stringify(await listAll()))
    console.log('mm text:', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => /more movement/i.test(e.innerText || '') && e.children.length < 3 && e.getClientRects().length).map((e) => e.tagName + '.' + e.className))))
    await shot('s15-extensions', await find(/more movement/i))
    const mm = await find(/more movement/i)
    if (mm) { await click(mm); await sleep(1500); await shot('s16-more-movement-added', null) }
    await page.keyboard.press('Escape'); await sleep(800)
    for (const cat of ['MOVEMENT', 'EVENTS', 'CONTROL', 'SENSORS', 'OPERATORS', 'VARIABLES']) {
      const c = await find(cat)
      if (c) { await click(c); await sleep(900); await shot(`cat-${cat.toLowerCase()}`, c) }
    }
  } catch (e) {
    console.log('ERROR', e.message)
    await page.screenshot({ path: `${S}/error.png` })
  }
  try {
    // the rest is optional extras: close whatever is open and look at the canvas parts
    await page.keyboard.press('Escape'); await sleep(800)
    const close = await find(/^(Close|close|Cancel)$/, 'button, [role=button]')
    console.log('close candidate', JSON.stringify(close))
    await shot('s12-state', null)
    console.log('final:', JSON.stringify(await listAll()))
  } catch (e) {
    console.log('ERROR', e.message)
    await page.screenshot({ path: `${S}/error.png` })
  }
  fs.writeFileSync(`${S}/steps.json`, JSON.stringify(steps, null, 1))
  await browser.close()
})()
