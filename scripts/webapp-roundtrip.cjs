// node roundtrip.cjs <outDir> <file.llsp3>...
// Opens each project in the SPIKE web app and downloads it again, so the app writes its own
// icon.svg (the block picture) into the file.
const puppeteer = (() => { try { return require('puppeteer-core') } catch { return require('C:/Users/HSIV/repos/pandora-to-spotify/node_modules/puppeteer-core') } })()
const fs = require('fs')
const path = require('path')
const [outDir, ...files] = process.argv.slice(2)
const PROFILE = require('os').tmpdir() + '/spike-profile-rt'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
fs.mkdirSync(outDir, { recursive: true })

;(async () => {
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', userDataDir: PROFILE, args: ['--window-size=1440,900'] })
  const page = (await browser.pages())[0]
  await page.setViewport({ width: 1440, height: 900 })
  page.on('dialog', (d) => d.accept())
  let saved = null
  await page.exposeFunction('__saveBytes', (name, b64) => { const p = path.join(outDir, name.endsWith('.llsp3') ? name : name + '.llsp3'); fs.writeFileSync(p, Buffer.from(b64, 'base64')); saved = path.basename(p); console.log('saved via picker', p) })
  const cdp = await page.createCDPSession()
  await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: path.resolve(outDir), eventsEnabled: true })

  const box = (label) => page.evaluate((label) => {
    const lab = (e) => (e.getAttribute('aria-label') || e.innerText || '').trim().replace(/\s+/g, ' ')
    const els = [...document.querySelectorAll('body *')].filter((e) => e.getClientRects().length && (label instanceof Object ? new RegExp(label.re, 'i').test(lab(e)) : lab(e) === label))
    els.sort((a, b) => a.getBoundingClientRect().width * a.getBoundingClientRect().height - b.getBoundingClientRect().width * b.getBoundingClientRect().height)
    if (!els[0]) return null
    const r = els[0].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]
  }, label)
  async function clickWhen(label, ms = 15000) {
    const t0 = Date.now()
    while (Date.now() - t0 < ms) { const b = await box(label); if (b) { await page.mouse.click(b[0], b[1]); return } await sleep(300) }
    throw new Error('not found ' + JSON.stringify(label))
  }

  await page.goto('https://spike.legoeducation.com/', { waitUntil: 'domcontentloaded' })
  await sleep(4000)
  await clickWhen('SPIKE Prime', 20000)
  await sleep(2000)
  try { await clickWhen('GOT IT', 8000) } catch {}
  for (const file of files) {
    const before = new Set(fs.readdirSync(outDir))
    // home screen: Open Project tile, then the file chooser
    let tile = null
    for (let i = 0; i < 40 && !tile; i++) {
      tile = await page.evaluate(() => { const e = [...document.querySelectorAll('button,[role=button]')].find((e) => e.getClientRects().length && (e.getAttribute('aria-label') || e.innerText || '').trim() === 'Open Project'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] })
      // after Close project the app shows a HOME / NEW PROJECT chooser: HOME's icon sits at (480, 410)
      if (!tile) { if (i % 6 === 2) await page.mouse.click(480, 410); await sleep(500) }
    }
    if (!tile) { await page.screenshot({ path: path.join(outDir, 'no-tile.png') }); throw new Error('no Open Project tile') }
    // stand in for the File System Access pickers: open hands over our file, save hands the
    // bytes back to node
    await page.evaluate((name, b64) => {
      const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
      const writable = (saveName) => { const parts = []; return { write: async (d) => { parts.push(d?.data ?? d) }, close: async () => { const blob = new Blob(parts); const buf = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000)); await window.__saveBytes(saveName, btoa(s)) }, abort: async () => {} } }
      const handle = (n, getBytes) => ({ kind: 'file', name: n, getFile: async () => new File([getBytes()], n), queryPermission: async () => 'granted', requestPermission: async () => 'granted', isSameEntry: async () => false, createWritable: async () => writable(n) })
      window.showOpenFilePicker = async () => [handle(name, () => bytes)]
      window.showSaveFilePicker = async (opts) => handle(opts?.suggestedName || 'download.llsp3', () => new Uint8Array())
    }, path.basename(file), fs.readFileSync(file).toString('base64'))
    await page.mouse.click(tile[0], tile[1])
    await clickWhen('Open project settings', 20000)
    await sleep(1500)
    await clickWhen({ re: '^download$' }, 5000)
    // wait for a new finished file
    let got = null
    saved = null
    for (let i = 0; i < 60 && !got; i++) { await sleep(500); got = saved || fs.readdirSync(outDir).find((f) => !before.has(f) && f.endsWith('.llsp3')) }
    console.log(file, '->', got)
    await page.screenshot({ path: path.join(outDir, path.basename(file, '.llsp3') + '.png') })
    // back to home for the next one
    await clickWhen('Close project', 5000); await sleep(1000)
    try { await clickWhen({ re: "^(don.?t save|no|discard|close without saving)" }, 2500) } catch {}
    await sleep(1000)
  }
  await browser.close()
})().catch((e) => { console.error('ERROR', e.message); process.exit(1) })
