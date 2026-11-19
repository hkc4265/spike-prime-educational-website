# SPIKE Prime Sumo Bot binder

Vite + React single page documenting a LEGO SPIKE Prime sumo robot, styled on FRC 4414 HighTide's technical binder.

## Commands
- `npm run dev` - dev server (localhost:5173)
- `npm run build` - production build to `dist/`
- `npm run code` - re-extract block images from `Spike Code Segments/*.llsp3` into `public/code/` (run after re-saving a SPIKE project)
- `node scripts/process-renders.mjs` - rebuild hero/subsystem renders and `src/layout.json` from Studio exports in `renders-src2/`
- `node scripts/make-challenges.mjs` - write learn-path SPIKE projects to `Spike Code Segments/Challenges v2/` (skips existing files; `--force` rebuilds). Project ids must be `[A-Za-z0-9_-]` or the app refuses the file
- `node scripts/webapp-roundtrip.cjs <outDir> <file.llsp3>...` - opens each project in the SPIKE web app (headless Chrome + puppeteer-core) and downloads it again, so the app draws the real `icon.svg`. Copy the results back into `Challenges v2/`, then `npm run code`. No desktop-app step needed. The app opens/saves through `showOpenFilePicker`/`showSaveFilePicker`, which the script stubs
- `npm run slides:code` - coding-only deck `dist-slides/SPIKE-Sumo-Coding.pptx` (`scripts/build-code-slides.mjs`) in the Secret City Wildbots look (black + neon green, 4265 gear-color squares; Big Shoulders Display / Atkinson Hyperlegible / JetBrains Mono, all Google Fonts). One slide per challenge: program on the right, and on the left only what the blocks can't show (start point, goal, new blocks, done when), from `src/deck.js`. Never restate ports or numbers that are in the picture. Multi-stack (`wide`) programs also get one close-up per stack; build order, concept and help go in the speaker notes. `npm run slides` is the older all-in-one deck
- `node scripts/capture-app-screens.cjs <outDir>` - re-takes the web-app screenshots behind the click-throughs (`src/walkthroughs.js`, images in `public/app/`). Screens that need a real hub (Chrome's pairing window, the hub panel: rename, delete programs) are not captured

## Where things live
- Text, specs and code walkthroughs: `src/parts.js` (spec rows set to `'TODO'` are hidden)
- Hero with callouts: `src/Hero.jsx` (`?tune` in the URL to place callout dots)
- Subsystem scroll story + full program: `src/Subsystems.jsx`
- Student learn path (`learn.html`, entry `src/learn-page.jsx`): page `src/Learn.jsx`, challenge text in `src/challenges.js`. Shared nav and page list: `src/Nav.jsx`
- Rules and match play (`rules.html`, entry `src/rules-page.jsx`): page `src/Rules.jsx`, text in `src/rules.js`
- Wiring (`wiring.html`, `src/Wiring.jsx`) and Connecting (`connect.html`, `src/Connect.jsx`) pages, text in `src/setup.js`: port map A left + B right seen from behind / C+D light / E ultrasonic / F force; web-app click-throughs, naming the hub, clearing old programs. `day2.html` only forwards old links to `wiring.html`
- First 30 minutes (`start.html`, `src/Start.jsx`): five self-guided stations for before the teacher arrives (build, wire, rules, connect, block colors). Deliberately no code and no links to the other pages. `npm run offline:start` packs it into `dist-offline/SPIKE-Sumo-First-30.html`
- Click-throughs of the SPIKE web app: `src/ClickThrough.jsx`, steps + ring boxes (% of the screenshot) in `src/walkthroughs.js`
- Ideas for future sections: `docs/ideas/site-additions.md`

## Design
Use the `design-taste-frontend` skill (`.claude/skills/`) for UI work, in **redesign - preserve** mode:
- Design read: print-style technical binder for teachers, judges and teammates; clean engineering-documentation language; native CSS, no design system.
- Dials: DESIGN_VARIANCE 5, MOTION_INTENSITY 4, VISUAL_DENSITY 4.
- Keep: cream page, single teal accent, Archivo (italic 900 for the hero) + JetBrains Mono for ports and values, 12px container radius.
- Light mode only on purpose: the ghosted renders are baked for a light background.
- No em-dashes in visible copy; max one eyebrow per three sections.
