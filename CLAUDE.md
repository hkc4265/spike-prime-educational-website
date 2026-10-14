# SPIKE Prime Sumo Bot binder

Vite + React single page documenting a LEGO SPIKE Prime sumo robot, styled on FRC 4414 HighTide's technical binder.

## Commands
- `npm run dev` - dev server (localhost:5173)
- `npm run build` - production build to `dist/`
- `npm run code` - re-extract block images from `Spike Code Segments/*.llsp3` into `public/code/` (run after re-saving a SPIKE project)
- `node scripts/process-renders.mjs` - rebuild hero/subsystem renders and `src/layout.json` from Studio exports in `renders-src2/`
- `node scripts/make-challenges.mjs` - write learn-path SPIKE projects to `Spike Code Segments/Challenges/` (skips existing files). Each must be opened and saved in the SPIKE app to get its block picture, then `npm run code`. Project ids must be `[A-Za-z0-9_-]` or the app refuses the file

## Where things live
- Text, specs and code walkthroughs: `src/parts.js` (spec rows set to `'TODO'` are hidden)
- Hero with callouts: `src/Hero.jsx` (`?tune` in the URL to place callout dots)
- Subsystem scroll story + full program: `src/Subsystems.jsx`
- Student learn path (`learn.html`, entry `src/learn-page.jsx`): page `src/Learn.jsx`, challenge text in `src/challenges.js`. Shared nav and page list: `src/Nav.jsx`
- Rules and match play (`rules.html`, entry `src/rules-page.jsx`): page `src/Rules.jsx`, text in `src/rules.js`
- Ideas for future sections: `docs/ideas/site-additions.md`

## Design
Use the `design-taste-frontend` skill (`.claude/skills/`) for UI work, in **redesign - preserve** mode:
- Design read: print-style technical binder for teachers, judges and teammates; clean engineering-documentation language; native CSS, no design system.
- Dials: DESIGN_VARIANCE 5, MOTION_INTENSITY 4, VISUAL_DENSITY 4.
- Keep: cream page, single teal accent, Archivo (italic 900 for the hero) + JetBrains Mono for ports and values, 12px container radius.
- Light mode only on purpose: the ghosted renders are baked for a light background.
- No em-dashes in visible copy; max one eyebrow per three sections.
