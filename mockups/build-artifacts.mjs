// Bundles each hub mockup into one self-contained HTML fragment for publishing as an Artifact:
// JS and CSS inline, fonts from Google Fonts (the only font host Artifacts allow), and the
// renders published alongside the page as model/*.webp.
//
//   node mockups/build-artifacts.mjs <outDir>
//
// Set VITE_URL_A / VITE_URL_B / VITE_URL_C to the published Artifact links so the layout
// switcher can jump between them.
import { build } from 'vite'
import react from '@vitejs/plugin-react'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = resolve(process.argv[2] || join(root, 'mockups', 'dist'))
const tmp = join(outDir, '.build')

const PAGES = {
  a: 'Sumo Hub Robot Map',
  b: 'Sumo Hub Ask First',
  c: 'Sumo Hub Index',
}
const FONTS = 'https://fonts.googleapis.com/css2?family=Archivo:ital,wdth,wght@0,62..125,100..900;1,62..125,100..900&family=JetBrains+Mono:wght@100..800&display=swap'
// Google Fonts names the families without "Variable"; the nav sticks below a phone's status bar.
const OVERRIDES = `
:root { --sans: 'Archivo', system-ui, 'Segoe UI', sans-serif; --mono: 'JetBrains Mono', ui-monospace, Consolas, monospace; color-scheme: light; }
.nav { top: env(safe-area-inset-top, 0px); }
.switcher { bottom: calc(16px + env(safe-area-inset-bottom, 0px)); }`

process.env.VITE_ARTIFACT = '1'
await mkdir(tmp, { recursive: true })
const stub = join(tmp, 'empty.css')
await writeFile(stub, '')

for (const [k, title] of Object.entries(PAGES)) {
  const out = join(tmp, k)
  await build({
    configFile: false,
    root,
    base: './',
    publicDir: false,
    logLevel: 'warn',
    plugins: [react()],
    resolve: { alias: [{ find: /^@fontsource-variable\/.*/, replacement: stub }] },
    build: {
      outDir: out,
      emptyOutDir: true,
      cssCodeSplit: false,
      modulePreload: false,
      rollupOptions: { input: join(root, 'mockups', `hub-${k}.html`), output: { inlineDynamicImports: true } },
    },
  })
  const html = await readFile(join(out, 'mockups', `hub-${k}.html`), 'utf8')
  const js = await readFile(join(out, html.match(/<script[^>]+src="\.?\/?([^"]+)"/)[1].replace(/^(\.\.\/)+/, '')), 'utf8')
  const cssHref = html.match(/<link[^>]+rel="stylesheet"[^>]+href="\.?\/?([^"]+)"/)?.[1]
  const css = cssHref ? await readFile(join(out, cssHref.replace(/^(\.\.\/)+/, '')), 'utf8') : ''
  const page = `<title>${title}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}">
<style>${css}${OVERRIDES}</style>
<div id="root"></div>
<script type="module">${js.replace(/<\/script/gi, '<\\/script')}</script>
`
  await writeFile(join(outDir, `hub-${k}.html`), page)
  console.log(`hub-${k}.html  ${(page.length / 1024).toFixed(0)} KB`)
}
await rm(tmp, { recursive: true, force: true })
