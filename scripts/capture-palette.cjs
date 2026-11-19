// Captures the SPIKE web app's block-category strip (the colored dots down the left edge of a
// Word Blocks project) at 2x, plus where each category sits on it, for the block-color map in
// the learn path (src/BlockColorMap.jsx).
//
// Usage: node scripts/capture-palette.cjs  -> public/app/palette.png + src/palette.json
const puppeteer = (() => { try { return require('puppeteer-core') } catch { return require('C:/Users/HSIV/repos/pandora-to-spotify/node_modules/puppeteer-core') } })()
const fs = require('fs')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

;(async () => {
  const profile = require('os').tmpdir() + '/spike-profile-palette'
  fs.rmSync(profile, { recursive: true, force: true })
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', userDataDir: profile })
  const page = (await browser.pages())[0]
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 })
  const box = (pred) => page.evaluate((src) => {
    const test = new Function('s', `return ${src}`)
    const els = [...document.querySelectorAll('body *')].filter((e) => e.getClientRects().length && test((e.getAttribute('aria-label') || e.innerText || '').trim().replace(/\s+/g, ' ')))
    els.sort((a, b) => a.getBoundingClientRect().width * a.getBoundingClientRect().height - b.getBoundingClientRect().width * b.getBoundingClientRect().height)
    if (!els[0]) return null
    const r = els[0].getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }
  }, pred)
  const clickWhen = async (pred, ms = 20000) => {
    const t0 = Date.now()
    while (Date.now() - t0 < ms) { const b = await box(pred); if (b) { await page.mouse.click(b.x + b.w / 2, b.y + b.h / 2); return } await sleep(300) }
    throw new Error('not found: ' + pred)
  }
  await page.goto('https://spike.legoeducation.com/', { waitUntil: 'domcontentloaded' })
  await sleep(4000)
  await clickWhen("s === 'SPIKE Prime'")
  await sleep(2000)
  try { await clickWhen("s === 'GOT IT'", 8000) } catch {}
  await sleep(1500)
  const tile = await page.evaluate(() => { const e = [...document.querySelectorAll('button,[role=button]')].find((e) => e.getClientRects().length && (e.getAttribute('aria-label') || e.innerText || '').trim() === 'New Project'); const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] })
  await page.mouse.click(tile[0], tile[1])
  await clickWhen("s === 'WORD BLOCKS'")
  await clickWhen("s === 'CREATE'")
  await clickWhen("s === 'Open project settings'", 20000).catch(() => {})
  await page.keyboard.press('Escape')
  await sleep(3000)

  // the category buttons: a colored dot with its name under it
  const NAMES = ['MOTORS', 'MOVEMENT', 'LIGHT', 'SOUND', 'EVENTS', 'CONTROL', 'SENSORS', 'OPERATORS', 'VARIABLES', 'MY BLOCKS']
  const cats = []
  for (const n of NAMES) { const b = await box(`s === '${n}'`); if (b) cats.push({ name: n, ...b }) }
  const top = Math.floor(cats[0].y - 40), bottom = Math.ceil(cats[cats.length - 1].y + cats[cats.length - 1].h + 12)
  const clip = { x: 0, y: top, width: 64, height: bottom - top }
  await page.screenshot({ path: 'public/app/palette.png', clip })
  // the dot sits above each label: its center is about 24 px above the label's center
  const out = { width: clip.width, height: clip.height, categories: cats.map((c) => ({ name: c.name, label: +(((c.y + c.h / 2 - top) / clip.height) * 100).toFixed(2), dot: +(((c.y + c.h / 2 - 24 - top) / clip.height) * 100).toFixed(2) })) }
  fs.writeFileSync('src/palette.json', JSON.stringify(out, null, 1))
  console.log(JSON.stringify(out))
  await browser.close()
})().catch((e) => { console.error('ERROR', e.message); process.exit(1) })
