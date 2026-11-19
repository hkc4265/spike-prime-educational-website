// Builds the class pages (Wiring, Connect, Learn, Rules) into ONE self-contained HTML file, for
// schools whose web filter blocks the hosted site. Everything is inside: script, styles, fonts and
// every image the pages show. It opens straight from disk, a USB stick, or Canvas Files (which
// serves uploaded HTML with its scripts running).
//
// Usage: npm run offline         -> dist-offline/SPIKE-Sumo-Class.html (all four pages)
//        npm run offline:start   -> dist-offline/SPIKE-Sumo-First-30.html (start.html only)
//        node scripts/build-offline.mjs <entry.html> <out name.html>
import { build } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync, readdirSync, writeFileSync, statSync, rmSync } from 'node:fs'

const ENTRY = process.argv[2] ?? 'offline.html'
const OUT_DIR = 'dist-offline/_build'
const OUT_FILE = `dist-offline/${process.argv[3] ?? 'SPIKE-Sumo-Class.html'}`

// 1. One JS bundle and one CSS file, with fonts inlined into the CSS as data URLs.
await build({
  configFile: false,
  plugins: [react()],
  base: './',
  logLevel: 'warn',
  build: {
    outDir: OUT_DIR,
    emptyOutDir: true,
    assetsInlineLimit: () => true,
    cssCodeSplit: false,
    modulePreload: false,
    rollupOptions: { input: ENTRY, output: { inlineDynamicImports: true } },
  },
})

let html = readFileSync(`${OUT_DIR}/${ENTRY}`, 'utf8')

// 2. Pull the bundle and the stylesheet into the page.
html = html.replace(/<link rel="stylesheet"[^>]*href="\.\/(assets\/[^"]+\.css)"[^>]*>/, (_, file) =>
  `<style>${readFileSync(`${OUT_DIR}/${file}`, 'utf8')}</style>`)
let scriptTag = ''
let bundle = ''
html = html.replace(/<script type="module"[^>]*src="\.\/(assets\/[^"]+\.js)"[^>]*><\/script>/, (_, file) => {
  bundle = readFileSync(`${OUT_DIR}/${file}`, 'utf8')
  // a "</script" inside the bundle would end the inline script early
  scriptTag = `<script type="module">${bundle.replace(/<\/script/gi, '<\\/script')}</script>`
  return ''
})
if (!scriptTag || /src="\.\/assets|href="\.\/assets/.test(html)) throw new Error('could not inline the bundle or the stylesheet')

// 3. Every image path the bundle mentions (app/…, code/…, model/…), as data URLs. Reading the
// bundle, not src/, packs only what this entry's pages can show.
const MIME = { webp: 'image/webp', svg: 'image/svg+xml', png: 'image/png' }
const used = new Set()
for (const [, p] of bundle.matchAll(/['"`]((?:app|code|model)\/[\w.-]+\.(?:webp|svg|png))['"`]/g)) used.add(p)
// learn path pictures are built from a pattern (code/challenge-N.svg), so add them all
if (bundle.includes('code/challenge-')) for (const f of readdirSync('public/code')) if (/^challenge-\d+\.svg$/.test(f)) used.add(`code/${f}`)
const assets = {}
for (const p of [...used].sort()) {
  const ext = p.split('.').pop()
  assets[p] = `data:${MIME[ext]};base64,${readFileSync(`public/${p}`).toString('base64')}`
}
const assetScript = `<script>window.__OFFLINE_ASSETS__=${JSON.stringify(assets)}</script>`

html = html.replace('</head>', `${assetScript}\n</head>`).replace('</body>', `${scriptTag}\n</body>`)
writeFileSync(OUT_FILE, html)
rmSync(OUT_DIR, { recursive: true, force: true })
const mb = (statSync(OUT_FILE).size / 1048576).toFixed(1)
console.log(`${OUT_FILE}: ${mb} MB, ${Object.keys(assets).length} images packed in`)
