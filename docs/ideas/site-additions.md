# Potential site additions

Ideas for the binder, drawn from two older resources:

- `sumo class old to look through.pptx` (repo root): 40-slide "Sumo Bot: Masterclass" by Secret City Wildbots / FRC 4265. Its speaker notes are a teacher run-of-show, with a DOD (definition of done) and minutes for each slide.
- ATOMICEAGLES.com (redirects to sites.google.com/view/atomiceagles): FLL team Atomic Eagles, East Tennessee, 2023-24. It has rules, strategies, extra parts, video build guides and an Advanced Code PDF.

The binder already covers how this robot works: hero, subsystems (hub and motors, wheels and ball, ultrasonic, light, touch, frame, wire holders) and the full program. These additions cover how to compete with it and how to teach it.

## 1. Rules of the match
A compact spec-style card: wait 3 s; legal first move (an arc at least as wide as the robot, or touch the white line and then spin); win by pushing the opponent out of the ring; 1 ft x 1 ft and 2 lb maximum, all LEGO.

**Status: built (2026-10-14) as `rules.html`**, combining both sources. Ring size, match length and rounds are left to the event.

## 2. How a match plays out
Atomic Eagles' four phases: Opening, Seek, Defend, Attack. Show them as a timeline and link each phase to the subsystem that handles it (Opening to the opening sequence, Seek and Attack to the ultrasonic sensor, Defend to the light sensors). Reuses the existing code walkthroughs. **Status: built on `rules.html` with links to the binder and learn path.**

## 3. Build-to-learn path for teachers / students
Turn the deck's numbered challenges into a lesson track: drive 10 in, turn 90 degrees, stop at the white line, charge within 15 cm, broadcast, variables, My Blocks, maze, then the final full-code spec. Include times from the speaker notes. **Status: built (2026-10-14) as `learn.html`, challenges 1-8.** Not used yet: the deck's maze and My Blocks challenges (possible stretch goals).

## 4. Upgrades and win conditions
- Win conditions: scoop, flipper, scorpion tail, grabber.
- Frame strength: longer pins, at least two pins per joint, square frame.
- Wheel size trade-off (big is fast, small is harder to push) and gear ratios (1:2 strong, 2:1 fast).
- Extra parts (AtomicEagles): weight bricks over the wheels, white parts that trigger an opponent's line sensor, spikes, wide wheels, cleaning wheels with a lint roller.
- Could be illustrated with the exploded renders.

## 5. Tournament day
**Partly built:** `rules.html` has double elimination, reading Challonge and a pre-match checklist. A fuller tournament-day page is still open.
Double elimination explained, how to read a Challonge bracket (gray is a loss, orange is a win), pre-match checklist (clean wheels, battery, choose an opening; AtomicEagles suggests keeping several opening programs ready for different opponents).

## 6. What's next
Short closing section on FLL, then FRC, credited to FRC 4265 / Secret City Wildbots.

## Notes
- Slide 32 of the deck still has the placeholder "Harry add somethinig".
- Parts of the AtomicEagles strategy page and the deck are written for EV3 (motor ports B and C, EV3 wheels). Translate those to SPIKE Prime before using them.
